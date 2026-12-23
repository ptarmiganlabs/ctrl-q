#!/usr/bin/env bash
#
# Builds Ctrl-Q's macOS release binary, ctrl-q, in the repository root. The
# binary gets an ad-hoc signature only. Signing for distribution happens
# elsewhere.
#
#   bash scripts/release-macos.sh     # what CI runs
#
# In a release, ci.yaml's build-macos job runs this script, sign-macos signs
# and notarizes the binary, package-macos zips it, and publish-macos attaches
# the zip to the release. sign-macos holds the Apple credentials and runs none
# of this code, which is why this script stops where it does. Butler SOS and
# Butler build their macOS releases the same way.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

# Fixed rather than configurable: ci.yaml's macOS jobs and the release asset
# name use it too.
name=ctrl-q

# Bundle the app into one file, and turn that into the blob the executable
# carries.
echo "--- building"
./node_modules/.bin/esbuild src/ctrl-q.js --bundle --outfile=build.cjs --format=cjs --platform=node --target=node24 --inject:./src/lib/util/import-meta-url.js --define:import.meta.url=import_meta_url
node --experimental-sea-config sea-config.json

# Start from a copy of the Node.js executable. Its own signature goes first:
# postject changes the file, and the signature would no longer match it. An
# earlier build is removed rather than written over, because macOS kills a
# signed binary that changed in place.
rm -f "$name"
cp "$(command -v node)" "$name"
chmod 755 "$name"
codesign --remove-signature "$name"
npx postject "$name" NODE_SEA_BLOB sea-prep.blob --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2 --macho-segment-name NODE_SEA

# Apple silicon runs nothing that is not signed, so an ad-hoc signature for
# now. The Developer ID signature replaces it.
codesign --sign - "$name"

# Here because the job that signs the binary never runs it. Some line of its
# output must be the version being built and nothing else: a bare substring
# match would also accept 4.5.10 for 4.5.1, or an error message that happens to
# mention the version.
echo "--- smoke-testing"
version=$(node -p "require('./package.json').version")
if ! reported=$("./$name" --version); then
    echo "::error::The built binary failed to run: --version did not succeed."
    exit 1
fi
if ! grep -qE "^v?${version//./\\.}\$" <<< "$reported"; then
    echo "::error::The built binary reports version '$reported', expected '$version'."
    exit 1
fi
echo "--version reports $version"

echo "--- done"
ls -la "$name"
