import { Composition, Still } from "remotion";
import { AN_FRAMES, AnfaalReel } from "./Anfaal/Reel";
import { AnfaalCover } from "./Anfaal/Cover";
import { AnfaalCoverTransform } from "./Anfaal/CoverTransform";
import { AnfaalReel2, R2_FRAMES } from "./Anfaal2/Reel";
import { AnfaalReel2Cover } from "./Anfaal2/Cover";
import { AnfaalReel3, R3_FRAMES } from "./Anfaal3/Reel";
import { AnfaalReel3Cover } from "./Anfaal3/Cover";
import { AnfaalReel4, R4_FRAMES } from "./Anfaal4/Reel";
import { AnfaalReel4Cover } from "./Anfaal4/Cover";
import { AnfaalReel5, R5_FRAMES } from "./Anfaal5/Reel";
import { AnfaalReel5Cover } from "./Anfaal5/Cover";
import { JunoDark, JunoNoDave, JUNO_FRAMES, JUNO_FPS } from "./Juno/Motion";
import { JunoLogo, LOGO_FRAMES, LOGO_FPS } from "./Juno/Logo";
import { JunoChips, CHIPS_FRAMES, CHIPS_FPS } from "./Juno/Chips";
import { JunoChipsFlat } from "./Juno/ChipsFlat";
import { JunoChipsDeck, JunoChipsIso, JunoChipsHero } from "./Juno/Chips3D";
import { JunoLateCard, LATECARD_FRAMES, LATECARD_FPS } from "./Juno/LateCard";
import { JunoLate, LATE_FRAMES, LATE_FPS } from "./Juno/Late";
import { JunoBacklog, BACKLOG_FRAMES, BACKLOG_FPS } from "./Juno/IsoBacklog";
import { JunoPro, PRO_FRAMES, PRO_FPS } from "./Juno/IsoPro";
import { JunoWork, WORK_FRAMES, WORK_FPS } from "./Juno/IsoWork";
import { JunoIso, ISO_FRAMES, ISO_FPS } from "./Juno/Iso";
import { JunoChaos3D, C3D_FRAMES, C3D_FPS } from "./Juno/Chaos3D";
import { JunoChaos, JunoChaosGlass, CHAOS_FRAMES, CHAOS_FPS } from "./Juno/Chaos";

import { HubBoxTailor, TAILOR_FRAMES, TAILOR_FPS } from "./HubBox/Tailor";
import { HubBoxCarriers, CARRIERS_FRAMES, CARRIERS_FPS } from "./HubBox/Carriers";
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="AnfaalReel" component={AnfaalReel} durationInFrames={AN_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="AnfaalCover" component={AnfaalCover} width={1080} height={1920} />
    <Composition id="AnfaalReel2" component={AnfaalReel2} durationInFrames={R2_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="AnfaalReel3" component={AnfaalReel3} durationInFrames={R3_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="AnfaalReel4" component={AnfaalReel4} durationInFrames={R4_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="AnfaalReel5" component={AnfaalReel5} durationInFrames={R5_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="AnfaalReel5Cover" component={AnfaalReel5Cover} width={1080} height={1920} />
    <Still id="AnfaalReel4Cover" component={AnfaalReel4Cover} width={1080} height={1920} />
    <Still id="AnfaalReel3Cover" component={AnfaalReel3Cover} width={1080} height={1920} />
    <Still id="AnfaalReel2Cover" component={AnfaalReel2Cover} width={1080} height={1920} />
    <Still id="AnfaalCoverTransform" component={AnfaalCoverTransform} width={1080} height={1920} />
    <Composition id="JunoChipsFlat" component={JunoChipsFlat} durationInFrames={CHIPS_FRAMES} fps={CHIPS_FPS} width={1080} height={1920} />
    <Composition id="JunoChipsDeck" component={JunoChipsDeck} durationInFrames={CHIPS_FRAMES} fps={CHIPS_FPS} width={1080} height={1920} />
    <Composition id="JunoChipsIso" component={JunoChipsIso} durationInFrames={CHIPS_FRAMES} fps={CHIPS_FPS} width={1080} height={1920} />
    <Composition id="JunoChipsHero" component={JunoChipsHero} durationInFrames={CHIPS_FRAMES} fps={CHIPS_FPS} width={1080} height={1920} />
    <Composition id="JunoChips" component={JunoChips} durationInFrames={CHIPS_FRAMES} fps={CHIPS_FPS} width={1080} height={1920} />
    <Composition id="JunoLateCard" component={JunoLateCard} durationInFrames={LATECARD_FRAMES} fps={LATECARD_FPS} width={1080} height={1920} />
    <Composition id="JunoLate" component={JunoLate} durationInFrames={LATE_FRAMES} fps={LATE_FPS} width={1080} height={1920} />
    <Composition id="JunoBacklog" component={JunoBacklog} durationInFrames={BACKLOG_FRAMES} fps={BACKLOG_FPS} width={1080} height={1920} />
    <Composition id="JunoPro" component={JunoPro} durationInFrames={PRO_FRAMES} fps={PRO_FPS} width={1080} height={1920} />
    <Composition id="JunoWork" component={JunoWork} durationInFrames={WORK_FRAMES} fps={WORK_FPS} width={1080} height={1920} />
    <Composition id="JunoIso" component={JunoIso} durationInFrames={ISO_FRAMES} fps={ISO_FPS} width={1080} height={1920} />
    <Composition id="JunoChaos3D" component={JunoChaos3D} durationInFrames={C3D_FRAMES} fps={C3D_FPS} width={1080} height={1920} />
    <Composition id="JunoChaosGlass" component={JunoChaosGlass} durationInFrames={CHAOS_FRAMES} fps={CHAOS_FPS} width={1080} height={1920} />
    <Composition id="JunoChaos" component={JunoChaos} durationInFrames={CHAOS_FRAMES} fps={CHAOS_FPS} width={1080} height={1920} />
    <Composition id="JunoLogo" component={JunoLogo} durationInFrames={LOGO_FRAMES} fps={LOGO_FPS} width={1080} height={1920} />
    <Composition id="JunoNoDave" component={JunoNoDave} durationInFrames={JUNO_FRAMES} fps={JUNO_FPS} width={1080} height={1920} />
    <Composition id="JunoDark" component={JunoDark} durationInFrames={JUNO_FRAMES} fps={JUNO_FPS} width={1080} height={1920} />
    <Composition id="HubBoxTailor" component={HubBoxTailor} durationInFrames={TAILOR_FRAMES} fps={TAILOR_FPS} width={1080} height={1920} />
    <Composition id="HubBoxCarriers" component={HubBoxCarriers} durationInFrames={CARRIERS_FRAMES} fps={CARRIERS_FPS} width={1080} height={1920} />
  </>
);
