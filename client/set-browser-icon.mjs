import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Data, NtExecutable, NtExecutableResource, Resource } from 'resedit';

const browser = join(process.argv[2], 'chrome-win64');
const icon = Data.IconFile.from(readFileSync(new URL('./XhsCLI.ico', import.meta.url)));
const images = icon.icons.map(entry => entry.data);

// Windows reads the executable icon, while Chrome registers its window class
// with the icon from chrome.dll. Keep all other icon groups intact.
function setMainIcon(file, groupId) {
  const path = join(browser, file);
  const executable = NtExecutable.from(readFileSync(path));
  const resources = NtExecutableResource.from(executable);
  const [main] = Resource.IconGroupEntry.fromEntries(resources.entries);
  if (main?.id !== groupId) throw new Error(`Unexpected main icon in ${file}, expected ${groupId}`);
  Resource.IconGroupEntry.replaceIconsForResource(resources.entries, main.id, main.lang, images);
  resources.outputResource(executable);
  writeFileSync(path, Buffer.from(executable.generate()));
}

setMainIcon('chrome.exe', 'IDR_MAINFRAME');
setMainIcon('chrome.dll', 101);
