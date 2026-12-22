# Plesk / Node 20 native SQLite prebuild

The Linux x86-64 ABI 115 archive is built from the unmodified C/C++ and JavaScript sources of the official `better-sqlite3@12.11.1` npm package. The SHA-256 of that upstream npm tarball is `ebf0ed75a7a59dbcb3b24bbd014ef49d9f15bc328e4adcbf516f2a8fadfa2835`.

Build environment: Node.js 20.20.2 headers, node-gyp 12.4.0, GNU GCC/G++ 8.3 (Debian Buster), glibc 2.28 sysroot. For Node 20, compile the C++ addon with `-std=c++17` in the generated makefile (the upstream flag is C++20 for newer Node headers; no source changes). The archive contains only `build/Release/better_sqlite3.node`. The `.prebuild-installrc` at the repository root points the official package's prebuild installer to this archive. Other platforms and Node ABIs retain the regular upstream installation process.

To regenerate on a matching build environment, download and verify the npm tarball, extract it, run `node-gyp configure --release` with Node 20.20.2 and this toolchain, replace `-std=c++20` with `-std=c++17` in `build/better_sqlite3.target.mk`, run `make -C build BUILDTYPE=Release`, then create the archive from the package directory:

```sh
tar -czf better-sqlite3-v12.11.1-node-v115-linux-x64.tar.gz build/Release/better_sqlite3.node
readelf --version-info build/Release/better_sqlite3.node
```

Ensure the binary requires no GLIBC symbol newer than 2.28 and test loading it with Node 20 on glibc 2.28. Re-run the application's reservation, security, and build tests before publishing a replacement. The upstream SQLite and better-sqlite3 licenses remain applicable.

SHA-256 of the bundled prebuild archive: `2222aa044c9ff7afcd99202b283e67e8a10ca0bc09e606cf242dca207edf748f`.
