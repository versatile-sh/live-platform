import { openLink, platformSocket, type Link } from "../signal/link";

/** Puts someone in the room `slug` of the live test server and answers once they are inside. */
export function occupy(slug: string): Promise<Link> {
  return new Promise((inside, refused) => {
    const link = openLink({
      url: process.env.LIVE_SIGNAL ?? "",
      hello: { t: "join", slug, name: "Ana", listed: true },
      socket: platformSocket(),
      onEvent: (event) => {
        if (event.kind === "closed") refused(new Error(`the server turned the occupant of ${slug} away with ${event.code}`));
        else if (event.frame.t === "joined") inside(link);
      },
    });
  });
}
