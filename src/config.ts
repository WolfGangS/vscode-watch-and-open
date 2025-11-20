import * as vscode from "vscode";

export const configPrefix = "watch-and-open";

export class Config implements vscode.Disposable {
    private static instance: Config | undefined = undefined;

    private context: vscode.ExtensionContext;

    private disposables: vscode.Disposable[] = [];
    private hooks: { [key in ConfigKey]: ((value: any) => void)[] } = {
        [ConfigKey.Enabled]: [],
        [ConfigKey.Directories]: [],
    };

    static Create(context: vscode.ExtensionContext): Config {
        if (Config.instance) {
            throw new Error("Already created instance of singleton");
        }
        Config.instance = new Config(context);
        context.subscriptions.push(Config.instance);
        return Config.GetInstance();
    }

    static GetInstance(): Config {
        if (!Config.instance) {
            throw new Error("Singleton not created yet");
        }
        return Config.instance;
    }

    private constructor(context: vscode.ExtensionContext) {
        this.context = context;
    }

    start(): Config {
        this.stop();
        this.disposables.push(
            vscode.workspace.onDidChangeConfiguration((e) =>
                this.configChange(e)
            ),
        );
        return this;
    }

    stop(): Config {
        this.dispose();
        return this;
    }

    private configChange(event: vscode.ConfigurationChangeEvent) {
        for (const entry of Object.entries(this.hooks)) {
            if (!event.affectsConfiguration(`${configPrefix}.${entry[0]}`)) {
                continue;
            }
            const value = vscode.workspace.getConfiguration(configPrefix).get(
                entry[0],
            );
            entry[1].forEach((hook) => hook(value));
        }
    }

    get<T>(key: ConfigKey, defaultValue: T): T {
        return vscode.workspace.getConfiguration(configPrefix).get<T>(
            key,
            defaultValue,
        );
    }

    async set(key: ConfigKey, value: any) {
        await vscode.workspace.getConfiguration(configPrefix).update(
            key,
            value,
        );
    }

    watch<T>(key: ConfigKey, handler: (value: T) => void): Config {
        this.hooks[key].push(handler);
        return this;
    }

    dispose() {
        this.disposables.forEach((d) => d.dispose());
        this.disposables = [];
    }
}

export enum ConfigKey {
    Enabled = "enabled",
    Directories = "directories",
}
