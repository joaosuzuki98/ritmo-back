# Changelog

## [2.0.0](https://github.com/joaosuzuki98/ritmo-back/compare/v1.0.0...v2.0.0) (2026-12-05)


### ⚠ BREAKING CHANGES

* remove POST /api/v1/ai/chat; clients must use the new streaming API.

### Features

* add cosmic dust and mascot purchases ([2483be5](https://github.com/joaosuzuki98/ritmo-back/commit/2483be5367c80d7b5a832021f98db81b05cf5fd0))
* add friendship invitations ([ffb45c0](https://github.com/joaosuzuki98/ritmo-back/commit/ffb45c089d53e2c5a2a5864e656555426e645a0f))
* Add social profiles and global rankings ([1f59914](https://github.com/joaosuzuki98/ritmo-back/commit/1f5991448d1878ae4a9df5265e05fe413e2e51b6))
* add synchronized AI data operations ([e48c099](https://github.com/joaosuzuki98/ritmo-back/commit/e48c09959776178e3ce88c31913d27331ff581c3))
* add unique user handles ([a13ab21](https://github.com/joaosuzuki98/ritmo-back/commit/a13ab211d7a4b4f4c72c8cb513d6f8ee790ca736))
* calculate experience and provide global leaderboard ([6b63ad2](https://github.com/joaosuzuki98/ritmo-back/commit/6b63ad2335b72bc8bf443034c39e6c0c4f42c1f0))
* expose profile friends list ([46ee4fa](https://github.com/joaosuzuki98/ritmo-back/commit/46ee4facb24662e3680af5c54706e57767beff32))
* expose public profile statistics ([2de9f7c](https://github.com/joaosuzuki98/ritmo-back/commit/2de9f7c844bbd926e25c309cf4d41e0578f33fdf))
* Replace legacy chat with a server-side AI agent ([7397c77](https://github.com/joaosuzuki98/ritmo-back/commit/7397c777453ead01aaf805c7826c112682302e45))
* replace legacy chat with server-side AI agent ([e7d04e7](https://github.com/joaosuzuki98/ritmo-back/commit/e7d04e7761bb7d58691613567cd05daa0ad2d88a))
* synchronize selected user mascot ([1d7c77f](https://github.com/joaosuzuki98/ritmo-back/commit/1d7c77f28efe80ef42b03c25e6525b7c01fb37c9))

## 1.0.0 (2026-11-10)


### Features

* Add authentication and WatermelonDB sync ([ee04a22](https://github.com/joaosuzuki98/ritmo-back/commit/ee04a22ce5bc694e4cbae36627670aeac630ae3f))
* add backend authentication ([fd0bc0d](https://github.com/joaosuzuki98/ritmo-back/commit/fd0bc0dfd36c223be0dbaa8320d1b79cb8efe31c))
* add commit hooks and validation ([c0466e7](https://github.com/joaosuzuki98/ritmo-back/commit/c0466e7e56760214fa947808c6d7e78bf3b4e69f))
* add database initial migration ([c7452ee](https://github.com/joaosuzuki98/ritmo-back/commit/c7452eed043404874675519d14a01e25aae6c806))
* add initial server configuration and health check endpoint ([7e847db](https://github.com/joaosuzuki98/ritmo-back/commit/7e847dbf02c5e9f342102d79531f6466e5d4218e))
* add inngest package and container ([b9ea247](https://github.com/joaosuzuki98/ritmo-back/commit/b9ea24756f499c30e75defdefb7b8491bf686ebe))
* add mcp servers ([37afed0](https://github.com/joaosuzuki98/ritmo-back/commit/37afed0c7a54d220ad548705a78fb52df1a05297))
* add speckit ([4b80db3](https://github.com/joaosuzuki98/ritmo-back/commit/4b80db3428f6dfb97aa93073a89b3b5ded3a7819))
* add structured application logging ([b76b701](https://github.com/joaosuzuki98/ritmo-back/commit/b76b701978d83af16b478d5a80f1115b0038c23f))
* add WatermelonDB sync endpoints ([e6053f7](https://github.com/joaosuzuki98/ritmo-back/commit/e6053f7dcc33057ffae9e4373a4bb8ea102b2844))
* align Prisma schema with WatermelonDB ([b28ddcb](https://github.com/joaosuzuki98/ritmo-back/commit/b28ddcbf291f4f4bdd5c7a007b95ac86f23c01dc))
* configure problem details base URL ([c1ba91a](https://github.com/joaosuzuki98/ritmo-back/commit/c1ba91ae4a99d7c65fe1bbee3503bd4d7d9ab993))
* Expand AI chat proposals and insights ([fee42d5](https://github.com/joaosuzuki98/ritmo-back/commit/fee42d58b34e9555d362c30c3f2937c19bc6d0c0))
* expand AI proposals and insights ([3901e05](https://github.com/joaosuzuki98/ritmo-back/commit/3901e05d40205c0cbf6ed61f32da1ab517d97d5a))
* seed default incompletion reasons ([0b4fa7e](https://github.com/joaosuzuki98/ritmo-back/commit/0b4fa7e9021ba77ab245cf49f7891c47d3da0257))


### Bug Fixes

* return API errors as problem details ([e0be161](https://github.com/joaosuzuki98/ritmo-back/commit/e0be161524f7eb47b6b36853e221551844727ee7))
* use ES modules in application startup ([f040cfb](https://github.com/joaosuzuki98/ritmo-back/commit/f040cfb7a3ee99f909a649cd24bd8a3f924381b4))
