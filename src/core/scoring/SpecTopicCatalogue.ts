// Contract owned by this file: SpecTopicCatalogue lookup by id, room and area.
import type { SpecTopic } from './SpecTopic';

export interface SpecTopicCatalogue {
  getById(id: string): SpecTopic | undefined;
  getByRoomId(roomId: string): readonly SpecTopic[];
  getByAreaId(worldId: string, areaId: string): readonly SpecTopic[];
}
