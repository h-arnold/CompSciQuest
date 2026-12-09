// Deliberately throws while evaluating. Only the expectSeamDeleted guard
// imports it: a rejection that is not a module-resolution error must never be
// accepted as proof that a module was deleted.
throw new Error('throwingSeam is not a deleted module');
