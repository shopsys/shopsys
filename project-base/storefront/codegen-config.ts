import type { CodegenConfig } from '@graphql-codegen/cli';
import { NearOperationFileConfig } from '@graphql-codegen/near-operation-file-preset';

// Keep @graphql-codegen/near-operation-file-preset at 5.2.1 until it is compatible with
// @graphql-codegen/typescript-urql again. Versions 5.2.2 and 5.2.3 generate invalid `import * from` statements.
const codegenTypescriptConfig = {
    typesPrefix: 'Type',
    withHooks: true,
    withHOC: false,
    withComponent: false,
    scalars: {
        DateTime: 'string',
        FileUpload: 'File',
        Money: 'string',
        Password: 'string',
        Uuid: 'string',
    },
    avoidOptionals: {
        field: true,
        object: true,
        inputValue: false,
        defaultValue: true,
    },
    omitOperationSuffix: true,
    importTypes: true,
    preResolveTypes: false,
    skipTypename: false,
};

const config: CodegenConfig = {
    overwrite: true,
    schema: 'schema.graphql',
    documents: './graphql/requests/**/*.graphql',
    generates: {
        'schema.graphql.json': {
            plugins: ['introspection'],
            config: {
                minify: true,
            },
        },
        './graphql/types.ts': {
            // Only enums, input types and scalars, so that code uses the fragment types describing what was actually fetched
            config: { ...codegenTypescriptConfig, onlyOperationTypes: true },
            plugins: ['typescript'],
        },
        './graphql/': {
            preset: 'near-operation-file',
            presetConfig: {
                baseTypesPath: 'types',
                extension: '.generated.tsx',
            } as NearOperationFileConfig,
            // The urql parser is already in the bundle, unlike the larger parser of the graphql package used by graphql-tag
            config: { ...codegenTypescriptConfig, gqlImport: '@urql/core#gql' },
            plugins: [{ add: { content: '// @ts-nocheck' } }, 'typescript-operations', 'typescript-urql'],
        },
    },
};

export default config;
