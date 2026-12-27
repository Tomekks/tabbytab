import { VIEWS, type Tab, type ViewProps } from "./views";

// The only scrolling region in the detail pane besides the sidebar -- everything else
// in the detail pane (header, toolbar) is shrink-0 and stays put. See
// app/app/studio/STATUS.md for the full layout mechanism.
export function DiagramViewport({ active, ...viewProps }: { active: Tab } & ViewProps) {
  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-8 py-6">
      {VIEWS.map(({ name, View }) => name === active && <View key={name} {...viewProps} />)}
    </div>
  );
}
