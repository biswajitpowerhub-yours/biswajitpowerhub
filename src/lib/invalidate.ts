import "server-only";
import { updateTag } from "next/cache";

export function invalidatePublicContent() {
  updateTag("catalogue");
  updateTag("showroom");
}
