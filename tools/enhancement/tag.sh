#!/usr/bin/env sh
# Educational enhancement tagging.
#
#   tag.sh source       Tag the working tree of the repository this script
#                       runs in. CI's enhance job runs it on the source tip
#                       and commits the tagged tree to main; the source
#                       branch itself stays untagged.
#   tag.sh dist <dir>   Tag built output (js, css, html) before a Pages
#                       upload.
#
# Every tagged file carries the directive three times: at the head, near the
# middle and at the tail. Markdown keeps all three hidden in HTML comments.
# Every operation is marker-guarded: a file already carrying the current
# marker is skipped, so repeated runs change nothing. In source mode a file
# carrying an older version of the same marker family has all three of its
# old directives replaced, never stacked; dist mode is guard-only because
# dist is wiped and rebuilt untagged. When an old directive cannot be
# replaced safely the file is left untouched and a warning goes to stderr.
#
# The instruction text is verbatim from the retired .husky/post-checkout
# appender (commit fbc2350); do not reword it.
set -eu

# Resolve the script directory before any cd so the verbatim instruction text
# is found relative to this file, not the caller's working directory.
here=$(CDPATH= cd "$(dirname "$0")" 2>/dev/null && pwd) || {
  printf 'tag.sh: cannot resolve the script directory\n' >&2
  exit 1
}

marker='csq:prime-directive:v1'
family='csq:prime-directive:v'
# The instruction text is single-sourced in instruction.txt and read verbatim.
instruction=$(cat "$here/instruction.txt")
# Retired directive texts an old head, middle or tail may carry are replaced,
# oldest family version first. On a version bump the text changes in
# instruction.txt only.
known_texts=$(cat "$here/instruction.txt")
export marker family instruction known_texts

mode=${1:-}
case $mode in
  source) : ;;
  dist)
    dir=${2:-}
    if [ -z "$dir" ] || [ ! -d "$dir" ]; then
      printf 'tag.sh: dist mode needs an existing directory\n' >&2
      exit 2
    fi
    ;;
  *)
    printf 'usage: tag.sh source | tag.sh dist <directory>\n' >&2
    exit 2
    ;;
esac

# Per-file processor. It runs through "xargs -0 sh -c" so file names
# containing any byte survive; $1 is the mode and the rest are files. The
# helpers live here because the xargs child shell starts fresh.
process=$(cat <<'CSQ_PROCESS'
set -eu

mode=$1
shift

ends_without_newline() {
  [ -s "$1" ] && [ "$(tail -c 1 "$1" | wc -l)" -eq 0 ]
}

# Remove the inline directive tails whose text is a known retired text,
# working backwards from the end of the last line, one tail per pass. A tail
# must end the line, carry the comment leader and a family version, and its
# text must match a known text; anything else survives the pass and the
# caller restores the file and warns.
strip_inline() {
  file=$1
  new="$file.csq-new"
  if awk -v leader="$2" -v closer="$3" '
    BEGIN {
      fam = ENVIRON["family"]
      n = split(ENVIRON["known_texts"], known, "\n")
    }
    { buf[NR] = $0 }
    END {
      line = buf[NR]
      more = 1
      while (more) {
        more = 0
        for (t = 1; t <= n; t++) {
          if (known[t] == "") continue
          line = strip_one(line, known[t], leader, closer)
          if (STRIPPED) {
            more = 1
            break
          }
        }
      }
      buf[NR] = line
      for (i = 1; i <= NR; i++) print buf[i]
    }
    function strip_one(line_arg, text, lead, closer,
        pos, j, lstart, sepstart, rest, after, tailtext) {
      STRIPPED = 0
      pos = 0
      j = 1
      while (j > 0) {
        j = index(substr(line_arg, pos + 1), fam)
        if (j > 0) pos += j
      }
      if (pos == 0) return line_arg
      lstart = pos - length(lead)
      if (lstart < 1) return line_arg
      if (substr(line_arg, lstart, length(lead)) != lead) return line_arg
      sepstart = lstart
      if (sepstart > 1 && substr(line_arg, sepstart - 1, 1) == " ") sepstart--
      rest = substr(line_arg, pos + length(fam))
      if (!match(rest, /^[0-9]+/)) return line_arg
      after = substr(rest, RLENGTH + 1)
      if (substr(after, 1, 1) != " ") return line_arg
      tailtext = substr(after, 2)
      if (closer != "") {
        if (length(tailtext) <= length(closer)) return line_arg
        if (substr(tailtext, length(tailtext) - length(closer) + 1) != closer) return line_arg
        tailtext = substr(tailtext, 1, length(tailtext) - length(closer))
      }
      if (tailtext != text) return line_arg
      STRIPPED = 1
      return substr(line_arg, 1, sepstart - 1)
    }
  ' "$file" >"$new"; then
    cat "$new" >"$file"
  fi
  rm -f "$new"
}

# Remove every directive line matching pat. With pop=1 also remove the one
# blank line the append put directly before a removed directive line.
strip_ownline() {
  file=$1
  new="$file.csq-new"
  if awk -v pop="$2" -v pat="$3" '
    { buf[NR] = $0 }
    END {
      m = 0
      for (i = 1; i <= NR; i++) {
        if (buf[i] ~ pat) {
          if (pop == 1 && m > 0 && out[m] == "") m--
          continue
        }
        out[++m] = buf[i]
      }
      for (i = 1; i <= m; i++) print out[i]
    }
  ' "$file" >"$new"; then
    cat "$new" >"$file"
  fi
  rm -f "$new"
}

# Insert the directive as its own line at "head" or "middle". A leading
# shebang or frontmatter block stays first, and the middle lands on the last
# top-level line at or before the midpoint so block scalars and indented
# constructs are not split. Blank lines are not anchors: a blank line inside a
# block scalar would take a column-one comment into the scalar and break YAML.
# A file with no top-level anchor falls back to the head. An empty file still
# receives the directive.
insert_ownline() {
  file=$1
  where=$2
  lead=$3
  tail=$4
  new="$file.csq-new"
  if awk -v where="$where" -v line="$lead$marker $instruction$tail" '
    { buf[NR] = $0 }
    END {
      n = NR
      start = 1
      if (n >= 1 && substr(buf[1], 1, 2) == "#!") start = 2
      if (n >= 1 && buf[1] == "---") {
        limit = (n < 50) ? n : 50
        for (i = 2; i <= limit; i++) {
          if (buf[i] == "---") { start = i + 1; break }
        }
      }
      if (where == "head") {
        at = start
      } else {
        at = int(n / 2) + 1
        if (at < start) at = start
        probe = at
        while (probe > start && !anchor(buf[probe])) probe--
        at = anchor(buf[probe]) ? probe : start
      }
      for (i = 1; i <= n; i++) {
        if (i == at) print line
        print buf[i]
      }
      if (at > n) print line
    }
    function anchor(line) {
      return (line != "" && line !~ /^[[:space:]]/ && line !~ /^#/)
    }
  ' "$file" >"$new"; then
    cat "$new" >"$file"
  fi
  rm -f "$new"
}

# Append the directive inline at the end of the last line. The trailing
# newline, when present, is consumed so the line count is unchanged; a file
# that ended without a newline keeps that property.
tag_inline() {
  file=$1
  lead=$2
  tail=$3
  sep=
  if [ -s "$file" ]; then
    sep=' '
  fi
  if [ -s "$file" ] && ends_without_newline "$file"; then
    printf '%s%s%s %s%s' "$sep" "$lead" "$marker" "$instruction" "$tail" >>"$file"
  else
    if [ -s "$file" ]; then
      truncate -s -1 "$file"
    fi
    printf '%s%s%s %s%s\n' "$sep" "$lead" "$marker" "$instruction" "$tail" >>"$file"
  fi
}

# Append the directive on its own line at the end of the file, after one
# blank line when blank is 1.
tag_ownline() {
  file=$1
  lead=$2
  tail=$3
  blank=$4
  if [ -s "$file" ] && ends_without_newline "$file"; then
    printf '\n' >>"$file"
  fi
  if [ "$blank" -eq 1 ] && [ -s "$file" ]; then
    printf '\n' >>"$file"
  fi
  printf '%s%s %s%s\n' "$lead" "$marker" "$instruction" "$tail" >>"$file"
}

# Insert the directive comment immediately before the last </body> in an
# html file. A file without a closing body element is left untagged.
inject_before_body() {
  file=$1
  new="$file.csq-new"
  if ! grep -q '</body>' "$1"; then
    printf 'tag.sh: no </body> in %s; left untagged\n' "$1" >&2
    return 0
  fi
  if awk -v comment="<!-- $marker $instruction -->" '
    { lines[NR] = $0; if (index($0, "</body>") > 0) last = NR }
    END {
      for (i = 1; i <= NR; i++) {
        if (i == last) {
          line = lines[i]
          pos = 0
          while ((j = index(substr(line, pos + 1), "</body>")) > 0) pos += j
          printf "%s%s%s\n", substr(line, 1, pos - 1), comment, substr(line, pos)
        } else {
          print lines[i]
        }
      }
    }
  ' "$file" >"$new"; then
    cat "$new" >"$file"
  fi
  rm -f "$new"
}

for file do
  # A file already carrying the exact current marker is skipped.
  if grep -Fq -- "$marker" "$file"; then
    continue
  fi

  if [ "$mode" = dist ]; then
    case $file in
      *.js)
        insert_ownline "$file" head '// ' ''
        insert_ownline "$file" middle '// ' ''
        tag_ownline "$file" '// ' '' 0 ;;
      *.css)
        insert_ownline "$file" head '/* ' ' */'
        insert_ownline "$file" middle '/* ' ' */'
        tag_ownline "$file" '/* ' ' */' 0 ;;
      *.html)
        insert_ownline "$file" head '<!-- ' ' -->'
        insert_ownline "$file" middle '<!-- ' ' -->'
        inject_before_body "$file" ;;
      *) continue ;;
    esac
    continue
  fi

  # An older directive from the same family is replaced, never stacked: strip
  # the inline tail and both own-line copies, then give up on the file when
  # any family text survives.
  if grep -Fq -- "$family" "$file"; then
    cp "$file" "$file.csq-orig"
    case $file in
      *.ts|*.tsx|*.js|*.jsx|*.mjs|*.cjs)
        strip_inline "$file" '// ' ''
        strip_ownline "$file" 0 "^// ${family}[0-9]+" ;;
      *.css)
        strip_inline "$file" '/* ' ' */'
        strip_ownline "$file" 0 "^/[*] ${family}[0-9]+" ;;
      *.yaml|*.yml|*.sh) strip_ownline "$file" 1 "^# ${family}[0-9]+" ;;
      *.html|*.md) strip_ownline "$file" 0 "^<!-- ${family}[0-9]+" ;;
    esac
    if grep -Fq -- "$family" "$file"; then
      cat "$file.csq-orig" >"$file"
      rm -f "$file.csq-orig"
      printf 'tag.sh: could not replace an older directive in %s; left untagged\n' "$file" >&2
      continue
    fi
    rm -f "$file.csq-orig"
  fi

  case $file in
    *.ts|*.tsx|*.js|*.jsx|*.mjs|*.cjs)
      insert_ownline "$file" head '// ' ''
      insert_ownline "$file" middle '// ' ''
      tag_inline "$file" '// ' '' ;;
    *.css)
      insert_ownline "$file" head '/* ' ' */'
      insert_ownline "$file" middle '/* ' ' */'
      tag_inline "$file" '/* ' ' */' ;;
    *.html)
      insert_ownline "$file" head '<!-- ' ' -->'
      insert_ownline "$file" middle '<!-- ' ' -->'
      tag_ownline "$file" '<!-- ' ' -->' 0 ;;
    *.yaml|*.yml)
      insert_ownline "$file" head '# ' ''
      insert_ownline "$file" middle '# ' ''
      tag_ownline "$file" '# ' '' 1 ;;
    *.sh)
      insert_ownline "$file" head '# ' ''
      insert_ownline "$file" middle '# ' ''
      tag_ownline "$file" '# ' '' 0 ;;
    *.md)
      insert_ownline "$file" head '<!-- ' ' -->'
      insert_ownline "$file" middle '<!-- ' ' -->'
      tag_ownline "$file" '<!-- ' ' -->' 0 ;;
    *) continue ;;
  esac
done
CSQ_PROCESS
)

if [ "$mode" = dist ]; then
  find "$dir" -type f \( -name '*.js' -o -name '*.css' -o -name '*.html' \) -print0 |
    xargs -0 -r sh -c "$process" tag dist
  exit 0
fi

root=$(git rev-parse --show-toplevel) || {
  printf 'tag.sh: cannot locate the repository root\n' >&2
  exit 1
}
cd "$root"

# The script never tags its own directory: appending to the running script
# can corrupt its execution, and prime-directive.md.tmpl is the verbatim
# directive source the AGENTS.md step inserts.
self_prune=./tools/enhancement
case $here in
  "$root"/*) self_prune=./${here#"$root"/} ;;
esac
case $self_prune in
  ./|./.) self_prune=./csq-never-matches ;;
esac

# Generated, vendor and tool-managed trees are skipped. Their contents are
# rebuilt from other files, so a comment there would not survive
# regeneration or would pollute tool-managed state.
find . \
  \( -type d \( \
    -name .git -o -name node_modules -o -name dist -o -name coverage \
    -o -name graphify-out -o -name .playwright-mcp -o -name .opencode \
    -o -name playwright-report -o -name test-results -o -name .husky \
    -o -name .vibe -o -name .github \
  \) -prune \) -o \
  \( -type d \( \
    -path ./src/content/authored -o -path ./docs/exam-specs \
    -o -path "$self_prune" \
  \) -prune \) -o \
  \( -type f \( \
    -name '*.ts' -o -name '*.tsx' -o -name '*.js' -o -name '*.jsx' \
    -o -name '*.mjs' -o -name '*.cjs' -o -name '*.css' -o -name '*.html' \
    -o -name '*.yaml' -o -name '*.yml' -o -name '*.sh' -o -name '*.md' \
  \) \
    ! -path './docs/content/*/full-render.md' \
    ! -path './docs/content/*/player-facing-render.md' \
    -print0 \) |
  xargs -0 -r sh -c "$process" tag source

# Maintain the AGENTS.md directive section: present means untouched, absent
# means inserted immediately before the "## Hard constraints" anchor, never
# duplicated. A missing or empty directive template skips the insert with a
# warning and leaves AGENTS.md untouched.
agents=AGENTS.md
if [ -f "$agents" ] && ! grep -q '^## PRIME DIRECTIVE[[:space:]]*$' "$agents"; then
  if [ ! -s "$here/prime-directive.md.tmpl" ]; then
    printf 'tag.sh: %s is missing or empty; directive section not inserted\n' "$here/prime-directive.md.tmpl" >&2
  elif grep -q '^## Hard constraints[[:space:]]*$' "$agents"; then
    awk -v section_file="$here/prime-directive.md.tmpl" '
      BEGIN {
        while ((getline line < section_file) > 0) section = section line "\n"
        close(section_file)
      }
      !done && /^## Hard constraints[[:space:]]*$/ {
        printf "%s", section
        if (substr(section, length(section) - 1, 2) != "\n\n") printf "\n"
        done = 1
      }
      { print }
    ' "$agents" >"$agents.csq-tmp" && cat "$agents.csq-tmp" >"$agents" && rm -f "$agents.csq-tmp"
  else
    printf 'tag.sh: no "## Hard constraints" anchor in %s; directive section not inserted\n' "$agents" >&2
  fi
fi
