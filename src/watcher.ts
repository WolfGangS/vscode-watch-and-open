import * as vscode from "vscode";
import { Config, ConfigKey } from "./config";

type Watch = {directory:string;glob:string};
type WatchList = Watch[];

export class Watcher implements vscode.Disposable {
    private static instance: Watcher | undefined = undefined;

    private context: vscode.ExtensionContext;
    private config: Config;
    private enabled: boolean = false;

    private disposables: vscode.Disposable[] = [];

    static Create(context: vscode.ExtensionContext, config: Config): Watcher {
        if (Watcher.instance) {
            throw new Error("Already created instance of singleton");
        }
        Watcher.instance = new Watcher(context, config);
        context.subscriptions.push(Watcher.instance);
        return Watcher.GetInstance();
    }

    static GetInstance(): Watcher {
        if (!Watcher.instance) {
            throw new Error("Singleton not created yet");
        }
        return Watcher.instance;
    }

    private constructor(context: vscode.ExtensionContext, config: Config) {
        this.context = context;
        this.config = config;
        config.watch<boolean>(ConfigKey.Enabled, (enabled) => {
            this.enabledChange(enabled);
        });
        config.watch<WatchList>(ConfigKey.Directories, () => {
            this.setupWatchers();
        });
    }

    private enabledChange(enabled: boolean) {
        if (enabled) {
            this.start();
        } else {
            console.log("WAO: Watcher disabled");
            this.stop();
        }
    }

    private setupWatchers() {
        if (!this.enabled) {
            return;
        }
        this.dispose();
        const list = this.config.get<WatchList>(ConfigKey.Directories, []);
        console.log(JSON.stringify(list,null,2));
        for(const watch of list) {
            const glob = new vscode.RelativePattern(vscode.Uri.file(watch.directory),watch.glob);
            console.log(glob);
            const watcher = vscode.workspace.createFileSystemWatcher(glob, false, true, true);
            watcher.onDidCreate((e)=>this.fileCreated(watch,e));
            this.disposables.push(watcher);
        }
    }

    private fileCreated(watch:Watch, file:vscode.Uri) {
        vscode.workspace.openTextDocument(file).then(doc => {
            vscode.window.showTextDocument(doc);
        });
    }

    start(): Watcher {
        this.stop();
        this.enabled = true;
        console.log("WAO: Watcher enabled");
        this.setupWatchers();
        return this;
    }

    stop(): Watcher {
        this.dispose();
        this.enabled = false;
        return this;
    }

    dispose() {
        this.disposables.forEach((d) => d.dispose());
        this.disposables = [];
    }
}
