import React, { useState } from "react";
import { Button } from "react-bootstrap";
import { faClosedCaptioning } from "@fortawesome/free-solid-svg-icons";
import * as GQL from "src/core/generated-graphql";
import { Icon } from "src/components/Shared/Icon";
import { LoadingIndicator } from "src/components/Shared/LoadingIndicator";
import { useToast } from "src/hooks/Toast";

// plugin in ~/.stash/plugins/english-subtitles
const pluginID = "english-subtitles";

// Fetches English subtitles for the release by its code (via the plugin),
// then refreshes the scene so the player's CC menu lists them.
export const EnglishSubtitlesButton: React.FC<{
  scene: GQL.SceneDataFragment;
  onDone: () => Promise<void>;
}> = ({ scene, onDone }) => {
  const Toast = useToast();
  const [run] = GQL.useRunPluginOperationMutation();
  const [busy, setBusy] = useState(false);

  const hasEnglish = scene.captions?.some((c) => c.language_code === "en");

  async function onClick() {
    setBusy(true);
    try {
      const { data } = await run({
        variables: { plugin_id: pluginID, args: { scene_id: scene.id } },
      });
      Toast.success(String(data?.runPluginOperation ?? "Done"));
      await onDone();
    } catch (e) {
      Toast.error(e);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      className="minimal english-subtitles-button"
      title={hasEnglish ? "English subtitles added" : "Get English subtitles"}
      disabled={busy || hasEnglish}
      onClick={onClick}
    >
      {busy ? (
        <LoadingIndicator inline small message="" />
      ) : (
        <Icon icon={faClosedCaptioning} />
      )}
    </Button>
  );
};
