import * as vscode from 'vscode';
import { Commands } from './commands';
import { Config, ConfigKey } from './config';
import { Watcher } from './watcher';

export function activate(context: vscode.ExtensionContext) {

	console.log('Congratulations, your extension "watch-and-open" is now active!');

	
	const config = Config.Create(context).start();
	const commands = Commands.Create(context);
	const watcher = Watcher.Create(context, config);

	commands.addCommand('watch-and-open.enable', async () => {
		await config.set(ConfigKey.Enabled, true);
	});
	commands.addCommand('watch-and-open.disable', async () => {
		await config.set(ConfigKey.Enabled, false);
	});
	if(config.get<boolean>(ConfigKey.Enabled, true)) {
		watcher.start();
	}
}

export function deactivate() {}
