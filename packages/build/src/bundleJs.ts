import pluginTypeScript from '@babel/preset-typescript'
import { babel } from '@rollup/plugin-babel'
import { nodeResolve } from '@rollup/plugin-node-resolve'
import { join } from 'path'
import { rollup, type RollupOptions, type RollupOutput } from 'rollup'
import { root } from './root.ts'

const options: RollupOptions = {
  input: join(root, 'packages/workers-view/src/workersViewMain.ts'),
  preserveEntrySignatures: 'strict',
  treeshake: {
    propertyReadSideEffects: false,
  },
  output: {
    file: join(root, '.tmp/dist/dist/workersViewMain.js'),
    format: 'es',
    freeze: false,
    generatedCode: {
      constBindings: true,
      objectShorthand: true,
    },
  },
  external: ['electron', 'ws'],
  plugins: [
    babel({
      babelHelpers: 'bundled',
      extensions: ['.js', '.jsx', '.ts', '.tsx'],
      presets: [pluginTypeScript],
    }),
    nodeResolve(),
  ],
}

const getRenderedModuleIds = (output: RollupOutput['output']): readonly string[] => {
  const moduleIds: string[] = []
  for (const item of output) {
    if (item.type === 'chunk') {
      for (const [moduleId, renderedModule] of Object.entries(item.modules)) {
        if (renderedModule.renderedLength > 0) {
          moduleIds.push(moduleId)
        }
      }
    }
  }
  return moduleIds
}

/**
 * Bundles the worker and returns the ids of all modules whose code ended up in the output.
 */
export const bundleJs = async (): Promise<readonly string[]> => {
  const input = await rollup(options)
  const moduleIds: string[] = []
  try {
    const outputOptionsList = Array.isArray(options.output) ? options.output : options.output ? [options.output] : []
    for (const outputOptions of outputOptionsList) {
      const { output } = await input.write(outputOptions)
      moduleIds.push(...getRenderedModuleIds(output))
    }
  } finally {
    await input.close()
  }
  return moduleIds
}
