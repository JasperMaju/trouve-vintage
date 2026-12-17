/* macOS launcher for the compiled storefront and its local sample catalog. */
#include <mach-o/dyld.h>
#include <limits.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>

int main(void) {
    char executable[PATH_MAX];
    char directory[PATH_MAX];
    uint32_t size = sizeof(executable);
    if (_NSGetExecutablePath(executable, &size) != 0 || !realpath(executable, directory)) {
        fputs("Unable to locate the demo folder.\n", stderr);
        return 1;
    }
    char *last_separator = strrchr(directory, '/');
    if (!last_separator) return 1;
    *last_separator = '\0';
    if (chdir(directory) != 0) { perror("demo folder"); return 1; }
    execlp("node", "node", "demo/run.mjs", (char *)NULL);
    fputs("Install Node.js 24 or open this folder in Terminal and run node demo/run.mjs.\n", stderr);
    return 1;
}
