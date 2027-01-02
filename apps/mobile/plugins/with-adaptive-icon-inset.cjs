const { withFinalizedMod, XML } = require('expo/config-plugins');
const { join } = require('node:path');

module.exports = (config) =>
  withFinalizedMod(config, [
    'android',
    async (mod) => {
      const dir = join(mod.modRequest.platformProjectRoot, 'app/src/main/res/mipmap-anydpi-v26');
      for (const file of ['ic_launcher.xml', 'ic_launcher_round.xml']) {
        const path = join(dir, file);
        const xml = await XML.readXMLAsync({ path });
        const foreground = xml['adaptive-icon'].foreground[0];
        // Android의 108dp 레이어에서 중앙 72dp에 원본 아이콘을 맞춘다.
        if (foreground.$?.['android:drawable'] === '@mipmap/ic_launcher_foreground') {
          foreground.inset = [{ $: { ...foreground.$, 'android:inset': '16.6667%' } }];
          delete foreground.$;
          await XML.writeXMLAsync({ path, xml });
        }
      }
      return mod;
    },
  ]);
