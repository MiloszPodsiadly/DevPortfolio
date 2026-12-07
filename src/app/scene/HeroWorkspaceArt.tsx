import { THEME_ASSETS } from '../../theme/theme';
import { ThemeArtwork } from './ThemeArtwork';

export function HeroWorkspaceArt() {
  return (
    <ThemeArtwork
      className="workspace-illustration"
      nightfallAsset={THEME_ASSETS.nightfall.scene.workspace}
      quietStudioAsset={THEME_ASSETS['quiet-studio'].scene.workspace}
      eager
    />
  );
}
