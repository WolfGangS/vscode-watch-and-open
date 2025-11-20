# watch-and-open README

A simple extension taht you can set to monitor directories and automatically open files created there that match a glob pattern

## Features

 - Watch several directories
 - Per workspace if desired

## Requirements

 - A basic understanding of glob patterns

## Extension Settings

This extension contributes the following settings:

* `watch-and-open.enabled.enabled`: Enable/disable this extension.
* `watch-and-open.enabled.directories`: JSON array of directories to watch, e.g.
```json
{
    "watch-and-open.directories": [
        {
            "directory": "/tmp",
            "glob": "temp_log_*.log"
        }
    ]
}
```

## Known Issues

 - None so far

## Release Notes

### 0.0.1

Initial release