import { registerGuide } from "../registry.ts"
import { GUIDE } from "./guide.ts"

registerGuide("xiaohongshu", GUIDE)

export { getNote, downloadMedia } from "./note.ts"
export { getComments } from "./comments.ts"
export { userNotes } from "./user.ts"

import { xiaohongshu } from "../upstream/catalog.ts"
export const {
  ask,
  comment,
  commentDelete,
  comments,
  creatorNoteDetail,
  creatorNotes,
  creatorNotesSummary,
  creatorProfile,
  creatorStats,
  deleteNote,
  download,
  draftClear,
  draftDelete,
  draftOpen,
  drafts,
  feed,
  follow,
  liked,
  login,
  note,
  notifications,
  publish,
  saved,
  search,
  unfollow,
  user,
  whoami,
} = xiaohongshu
