/** A ref callback that shows a stream in the media element it is given. */
export function attach(stream: MediaStream | undefined) {
  return (element: HTMLMediaElement | null) => {
    if (element && element.srcObject !== (stream ?? null)) element.srcObject = stream ?? null;
  };
}
