import * as vscode from "vscode";

export class Commands implements vscode.Disposable {
    private static instance: Commands | undefined = undefined;

    private context: vscode.ExtensionContext;

    private disposables: vscode.Disposable[] = [];

    static Create(context: vscode.ExtensionContext): Commands {
        if (Commands.instance) {
            throw new Error("Already created instance of singleton");
        }
        Commands.instance = new Commands(context);
        context.subscriptions.push(Commands.instance);
        return Commands.GetInstance();
    }

    static GetInstance(): Commands {
        if (!Commands.instance) {
            throw new Error("Singleton not created yet");
        }
        return Commands.instance;
    }

    private constructor(context: vscode.ExtensionContext) {
        this.context = context;
    }

    addCommand(id: string, handler: () => void) {
        this.disposables.push(
            vscode.commands.registerCommand(id, handler),
        );
    }

    dispose() {
        this.disposables.forEach((d) => d.dispose());
    }
}
