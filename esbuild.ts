import esbuild from 'esbuild';
import { sassPlugin } from 'esbuild-sass-plugin';
import { builtinModules } from 'node:module';
import dotenv from 'dotenv';
import { cp } from 'node:fs/promises';
import path from 'node:path';
import { getBuildNumber } from './utils/buildHelper.js';
import type { SassPluginOptions } from 'esbuild-sass-plugin';

dotenv.config();
const buildNumber = getBuildNumber();
const NO_MORE_ASYNC_OPS = 0;
const UNCAUGHT_FATAL_EX = 1;
const SECOND_IN_ARRAY = 1;

const copyAssets = async (): Promise<void> => {
  try {
    await cp(
      path.resolve('./node_modules/govuk-frontend/dist/govuk/assets'),
      path.resolve('./public/assets'),
      { recursive: true },
    );
    await cp(
      path.resolve('./src/images'),
      path.resolve('./public/assets/images'),
      { recursive: true },
    );
    console.log('✅ GOV.UK assets & Images copied successfully.')
  } catch (error) {
    console.error('❌ Failed to copy assets:', error);
    process.exit(UNCAUGHT_FATAL_EX);
  }
};

const externalModules: string[] = [
  ...builtinModules,
  'express',
  'nunjucks',
  'dotenv',
  'cookie-signature',
  'body-parser',
  'express-session',
  'morgan',
  'compression',
  'axios',
  'util',
  'path',
  'fs',
  'csrf-sync',
  'http-errors',
  '*.node',
];

const buildScss = async (watch = false): Promise<esbuild.BuildContext | undefined> => {
  const options: esbuild.BuildOptions = {
    entryPoints: ['src/scss/main.scss'],
    bundle: true,
    outfile: `public/css/main.${buildNumber}.css`,
    external: ['*.woff', '*.woff2', '*.svg', '*.png', '*.jpg', '*.jpeg', '*.gif'],
    plugins: [
      sassPlugin({
        loadPaths: [
          path.resolve('.'),
          path.resolve('node_modules'),
        ],
        transform: (source: string) =>
          source
            .replace(/url\(["']?\/assets\/fonts\/(?<filename>[^"'\)]+)["']?\)/gv, 'url("/assets/fonts/$<filename>")')
            .replace(/url\(["']?\/assets\/images\/(?<filename>[^"'\)]+)["']?\)/gv, 'url("/assets/images/$<filename>")')
      } satisfies SassPluginOptions)
    ],
    loader: {
      '.scss': 'css',
      '.css': 'css',
    },
    minify: process.env.NODE_ENV === 'production',
    sourcemap: process.env.NODE_ENV !== 'production',
  };

  if (watch) {
    const context = await esbuild.context(options);
    await context.watch();
    return context;
  } else {
    await esbuild.build(options).catch((error: unknown) => {
      console.error('❌ SCSS build failed:', error);
      process.exit(UNCAUGHT_FATAL_EX);
    });
    return undefined;
  }
};

const buildAppJs = async (watch = false): Promise<esbuild.BuildContext | undefined> => {
  const options: esbuild.BuildOptions = {
    entryPoints: ['src/app.ts'],
    bundle: true,
    platform: 'node',
    target: 'esnext',
    format: 'esm',
    banner: {
      js: `
          import { createRequire as __createRequire } from "node:module";
          const require = __createRequire(import.meta.url);
        `
    },
    sourcemap: process.env.NODE_ENV !== 'production',
    minify: process.env.NODE_ENV === 'production',
    loader: {
      '.js': 'jsx',
      '.ts': 'tsx',
      '.json': 'json',
    },
    external: externalModules,
    outfile: 'public/app.js',
  };

  if (watch) {
    const context = await esbuild.context(options);
    await context.watch();
    return context;
  } else {
    await esbuild.build(options).catch((error: unknown) => {
      console.error('❌ app.js build failed:', error);
      process.exit(UNCAUGHT_FATAL_EX);
    });
    return undefined;
  }
};

const buildCustomJs = async (watch = false): Promise<esbuild.BuildContext | undefined> => {
  const options: esbuild.BuildOptions = {
    entryPoints: ['src/scripts/custom.ts'],
    bundle: true,
    platform: 'browser',
    target: 'esnext',
    format: 'esm',
    sourcemap: process.env.NODE_ENV !== 'production',
    minify: process.env.NODE_ENV === 'production',
    outfile: `public/js/custom.${buildNumber}.min.js`
  };

  if (watch) {
    const context = await esbuild.context(options);
    await context.watch();
    return context;
  } else {
    await esbuild.build(options).catch((error: unknown) => {
      console.error('❌ custom.js build failed:', error);
      process.exit(UNCAUGHT_FATAL_EX);
    });
    return undefined;
  }
}

const buildFrontendPackages = async (watch = false): Promise<esbuild.BuildContext | undefined> => {
  const options: esbuild.BuildOptions = {
    entryPoints: [
      'src/scripts/frontendPackagesEntry.ts',
    ],
    bundle: true,
    platform: 'browser',
    target: 'esnext',
    format: 'esm',
    sourcemap: process.env.NODE_ENV !== 'production',
    minify: process.env.NODE_ENV === 'production',
    treeShaking: false,
    outfile: `public/js/frontend-packages.${buildNumber}.min.js`,
  };

  if (watch) {
    const context = await esbuild.context(options);
    await context.watch();
    return context;
  } else {
    await esbuild.build(options).catch((error: unknown) => {
      console.error('❌ frontendPackagesEntry.js build failed:', error);
      process.exit(UNCAUGHT_FATAL_EX);
    });
    return undefined;
  }
}

const watchBuild = async (): Promise<void> => {
  try {
    await copyAssets();

    const contexts = await Promise.all([
      buildScss(true),
      buildAppJs(true),
      buildCustomJs(true),
      buildFrontendPackages(true),
    ]);

    console.log('✅ Watch mode started successfully. Watching for file changes...');

    const handleSigint = (): void => {
      console.log('\n🛑 Stopping watch mode...');
      void Promise.all(
        contexts
          .filter((context): context is esbuild.BuildContext => context !== undefined)
          .map(async (context) => { await context.dispose(); })
      ).then(() => {
        process.exit(NO_MORE_ASYNC_OPS);
      }).catch((err: unknown) => {
        console.error('❌ Error during cleanup:', err);
        process.exit(UNCAUGHT_FATAL_EX);
      });
    };

    process.on('SIGINT', handleSigint);
  } catch (error: unknown) {
    console.error('❌ Watch mode setup failed:', error);
    process.exit(UNCAUGHT_FATAL_EX);
  }
}

const build = async (): Promise<void> => {
  try {
    console.log('🚀 Starting build process...');

    // Copy assets
    await copyAssets();

    // Build all files
    await Promise.all([
      buildScss(false),
      buildAppJs(false),
      buildCustomJs(false),
      buildFrontendPackages(false)
    ]);

    console.log('✅ Build completed successfully.');
  } catch (error: unknown) {
    console.error('❌ Build process failed:', error);
    process.exit(UNCAUGHT_FATAL_EX);
  }
};

export { build, watchBuild };

if (import.meta.url === `file://${process.argv[SECOND_IN_ARRAY]}`) {
  const isWatch = process.argv.includes('--watch');

  if (isWatch) {
    watchBuild().catch((error: unknown) => {
      console.error('❌ Watch mode failed:', error);
      process.exit(UNCAUGHT_FATAL_EX);
    });
  } else {
    build().catch((error: unknown) => {
      console.error('❌ Build script failed:', error);
      process.exit(UNCAUGHT_FATAL_EX);
    });
  }
}
