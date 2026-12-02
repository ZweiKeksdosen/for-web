import {
  For,
  Match,
  Show,
  Switch,
  createSignal,
  onCleanup,
  onMount,
} from "solid-js";

import { Trans } from "@lingui/solid/macro";

import { CategoryButton, Column } from "@revolt/ui";
import { Symbol } from "@revolt/ui/components/utils/Symbol";

function ActionLabel(props: { action: string }) {
  return (
    <Switch fallback={props.action}>
      <Match when={props.action === "toggleMute"}>
        <Trans>Toggle mute</Trans>
      </Match>
      <Match when={props.action === "toggleDeafen"}>
        <Trans>Toggle deafen</Trans>
      </Match>
      <Match when={props.action === "toggleWindow"}>
        <Trans>Show / hide Stoat</Trans>
      </Match>
    </Switch>
  );
}

/**
 * Global keybinds (desktop app only)
 *
 * Recording a key combination happens in a native window of the desktop app,
 * because the shortcuts are registered system-wide, not inside this page.
 */
export default function Keybinds() {
  const api = window.native.keybinds!;

  const read = () => window.desktopConfig.get()?.keybinds ?? [];
  const [keybinds, setKeybinds] = createSignal(read());
  const [status, setStatus] = createSignal<Record<string, boolean>>({});

  onMount(() => {
    // sent by the desktop app after every change of the keybind list
    onCleanup(
      api.onStatus((newStatus) => {
        setStatus(newStatus);
        setKeybinds(read());
      }),
    );

    api.getStatus().then(setStatus);
  });

  return (
    <Column gap="lg">
      <CategoryButton.Group>
        <For
          each={keybinds()}
          fallback={
            <CategoryButton
              icon={<Symbol>keyboard</Symbol>}
              description={
                <Trans>
                  Add a keybind to control Stoat while it is in the background.
                </Trans>
              }
            >
              <Trans>No keybinds yet</Trans>
            </CategoryButton>
          }
        >
          {(keybind) => (
            <CategoryButton
              icon={<Symbol>keyboard</Symbol>}
              description={
                <Show
                  when={status()[keybind.id] !== false}
                  fallback={
                    <Trans>
                      Could not be registered: the combination is in use by
                      another application or not supported here.
                    </Trans>
                  }
                >
                  {keybind.accelerator}
                </Show>
              }
            >
              <ActionLabel action={keybind.action} />
            </CategoryButton>
          )}
        </For>
      </CategoryButton.Group>

      <CategoryButton.Group>
        <CategoryButton
          icon={<Symbol>edit</Symbol>}
          onClick={() => api.openSettings()}
          description={
            <Trans>Add, change or remove keybinds in a separate window.</Trans>
          }
        >
          <Trans>Edit keybinds</Trans>
        </CategoryButton>
      </CategoryButton.Group>
    </Column>
  );
}
