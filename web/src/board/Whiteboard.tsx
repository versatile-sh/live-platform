import { CaptureUpdateAction, Excalidraw, restoreElements } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import { useEffect, useState, useSyncExternalStore } from "react";

import { useT } from "../i18n/I18nProvider";

import type { BoardElement, BoardSync } from "./board-sync";
import { wins } from "./board-sync";
import { FLOATING } from "../ui/styles";

type Api = Parameters<NonNullable<Parameters<typeof Excalidraw>[0]["excalidrawAPI"]>>[0];
type SceneElements = Parameters<Api["updateScene"]>[0]["elements"];

(window as unknown as { EXCALIDRAW_ASSET_PATH: string }).EXCALIDRAW_ASSET_PATH = "/assets/board/";

function clean(elements: readonly BoardElement[]): NonNullable<SceneElements> {
  return restoreElements(elements as never, null);
}

/** The room's shared whiteboard: what I draw goes to the others, and what they draw is merged into mine without entering my undo history. Read only, it shows and takes nothing from me. */
export default function Whiteboard({ sync, langCode, readOnly = false, light = false }: { sync: BoardSync; langCode: string; readOnly?: boolean; light?: boolean }) {
  const t = useT();
  const [api, setApi] = useState<Api | undefined>();
  const oversized = useSyncExternalStore(sync.subscribe, sync.getOversized);

  useEffect(function mergeWhatOthersDraw() {
    if (!api) return;
    const merge = () => {
      const mine = api.getSceneElementsIncludingDeleted() as unknown as readonly BoardElement[];
      const byId = new Map(mine.map((element) => [element.id, element]));
      const incoming = sync.getSnapshot().filter((element) => wins(element, byId.get(element.id)));
      if (incoming.length === 0) return;
      for (const element of clean(incoming) as unknown as BoardElement[]) byId.set(element.id, element);
      api.updateScene({ elements: [...byId.values()] as never, captureUpdate: CaptureUpdateAction.NEVER });
    };
    merge();
    return sync.subscribe(merge);
  }, [api, sync]);

  return (
    <div className="relative h-full w-full">
      <Excalidraw
        excalidrawAPI={setApi}
        initialData={{ elements: clean(sync.getSnapshot()), appState: { viewBackgroundColor: "#ffffff" } }}
        theme={light ? "light" : "dark"}
        langCode={langCode}
        viewModeEnabled={readOnly}
        UIOptions={{ tools: { image: false }, canvasActions: { loadScene: false, saveToActiveFile: false, toggleTheme: false, export: false } }}
        onChange={(elements) => (readOnly ? undefined : sync.local(elements as unknown as readonly BoardElement[]))}
      />
      {oversized > 0 && !readOnly ? (
        <p role="status" className={`${FLOATING} pointer-events-none absolute bottom-3 left-1/2 z-(--layer-raise) -translate-x-1/2 px-4 py-2 text-small`}>
          {t("board.tooLarge")}
        </p>
      ) : null}
    </div>
  );
}
