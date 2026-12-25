import { drawIcon } from "@/lib/icon";

export const dynamic = "force-static";

export function GET() {
  return drawIcon(512);
}
