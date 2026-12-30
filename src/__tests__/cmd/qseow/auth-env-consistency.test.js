import { Command } from 'commander';
import { applyLegacyAuthEnvFallbacks } from '../../../lib/cli/auth-env.js';
import { setupQseowUserActivityCustomPropertyCommand } from '../../../lib/cli/qseow-cp-user-activity-bucket.js';
import { setupQseowMasterItemImportCommand } from '../../../lib/cli/qseow-master-item-import.js';
import { setupQseowGetMasterMeasureCommand } from '../../../lib/cli/qseow-get-master-measure.js';
import { setupQseowDeleteMasterMeasureCommand } from '../../../lib/cli/qseow-delete-master-measure.js';
import { setupQseowGetMasterDimensionCommand } from '../../../lib/cli/qseow-get-master-dimension.js';
import { setupQseowDeleteMasterDimensionCommand } from '../../../lib/cli/qseow-delete-master-dimension.js';
import { setpQseowGetVariableCommand } from '../../../lib/cli/qseow-get-variable.js';
import { setupQseowDeleteVariableCommand } from '../../../lib/cli/qseow-delete-variable.js';
import { setupQseowScrambleFieldCommand } from '../../../lib/cli/qseow-scramble-field.js';
import { setupGetScriptCommand } from '../../../lib/cli/qseow-get-script.js';
import { setupAppMetadataGetCommand } from '../../../lib/cli/qseow-app-metadata-get.js';
import { setupQseowGetBookmarkCommand } from '../../../lib/cli/qseow-get-bookmark.js';
import { setupGetTaskCommand } from '../../../lib/cli/qseow-get-task.js';
import { setupQseowSetTaskCustomPropertyCommand } from '../../../lib/cli/qseow-set-task-cp.js';
import { setupQseowImportTaskFromFileCommand } from '../../../lib/cli/qseow-import-task-from-file.js';
import { setupQseowImportAppFromFileCommand } from '../../../lib/cli/qseow-import-app-from-file.js';
import { setupQseowExportAppCommand } from '../../../lib/cli/qseow-export-app-to-file.js';
import { setupQseowTestConnectionCommand } from '../../../lib/cli/qseow-test-connection.js';
import { setupQseowVisualiseTaskCommand } from '../../../lib/cli/qseow-visualise-task.js';
import { setupQseowGetProxySessionsCommand } from '../../../lib/cli/qseow-get-proxy-session.js';
import { setupQseowDeleteProxySessionsCommand } from '../../../lib/cli/qseow-delete-proxy-session.js';

const CANONICAL_AUTH_ENV = {
    '--auth-user-dir': 'CTRLQ_USER_DIR',
    '--auth-user-id': 'CTRLQ_USER_ID',
    '--auth-type': 'CTRLQ_AUTH_TYPE',
    '--auth-cert-file': 'CTRLQ_CERT_FILE',
    '--auth-cert-key-file': 'CTRLQ_CERT_KEY_FILE',
    '--auth-root-cert-file': 'CTRLQ_ROOT_CERT_FILE',
    '--auth-jwt': 'CTRLQ_JWT',
};

function buildQseowProgram() {
    const qseow = new Command('qseow');
    setupQseowUserActivityCustomPropertyCommand(qseow);
    setupQseowMasterItemImportCommand(qseow);
    setupQseowGetMasterMeasureCommand(qseow);
    setupQseowDeleteMasterMeasureCommand(qseow);
    setupQseowGetMasterDimensionCommand(qseow);
    setupQseowDeleteMasterDimensionCommand(qseow);
    setpQseowGetVariableCommand(qseow);
    setupQseowDeleteVariableCommand(qseow);
    setupQseowScrambleFieldCommand(qseow);
    setupGetScriptCommand(qseow);
    setupAppMetadataGetCommand(qseow);
    setupQseowGetBookmarkCommand(qseow);
    setupGetTaskCommand(qseow);
    setupQseowSetTaskCustomPropertyCommand(qseow);
    setupQseowImportTaskFromFileCommand(qseow);
    setupQseowImportAppFromFileCommand(qseow);
    setupQseowExportAppCommand(qseow);
    setupQseowTestConnectionCommand(qseow);
    setupQseowVisualiseTaskCommand(qseow);
    setupQseowGetProxySessionsCommand(qseow);
    setupQseowDeleteProxySessionsCommand(qseow);
    return qseow;
}

describe('QSEoW --auth-* environment variable consistency (#713)', () => {
    test('every QSEoW command binds each --auth-* option to the same canonical CTRLQ_* env var', () => {
        const qseow = buildQseowProgram();
        const mismatches = [];

        for (const cmd of qseow.commands) {
            for (const opt of cmd.options) {
                const expected = CANONICAL_AUTH_ENV[opt.long];
                if (expected && opt.envVar !== expected) {
                    mismatches.push(`${cmd.name()} ${opt.long}: expected ${expected}, got ${opt.envVar}`);
                }
            }
        }

        expect(mismatches).toEqual([]);
    });

    test('applyLegacyAuthEnvFallbacks maps unset canonical vars from legacy CTRLQ_AUTH_* vars', () => {
        const env = {
            CTRLQ_AUTH_USER_DIR: 'LEGACY_DIR',
            CTRLQ_AUTH_USER_ID: 'legacy-user',
            CTRLQ_AUTH_CERT_FILE: '/legacy/client.pem',
            CTRLQ_AUTH_CERT_KEY_FILE: '/legacy/client_key.pem',
            CTRLQ_AUTH_ROOT_CERT_FILE: '/legacy/root.pem',
            CTRLQ_AUTH_JWT: 'legacy-jwt',
        };

        applyLegacyAuthEnvFallbacks(env);

        expect(env.CTRLQ_USER_DIR).toBe('LEGACY_DIR');
        expect(env.CTRLQ_USER_ID).toBe('legacy-user');
        expect(env.CTRLQ_CERT_FILE).toBe('/legacy/client.pem');
        expect(env.CTRLQ_CERT_KEY_FILE).toBe('/legacy/client_key.pem');
        expect(env.CTRLQ_ROOT_CERT_FILE).toBe('/legacy/root.pem');
        expect(env.CTRLQ_JWT).toBe('legacy-jwt');
    });

    test('applyLegacyAuthEnvFallbacks does not overwrite canonical CTRLQ_* vars when already set', () => {
        const env = {
            CTRLQ_USER_DIR: 'CANONICAL_DIR',
            CTRLQ_AUTH_USER_DIR: 'LEGACY_DIR',
            CTRLQ_JWT: 'canonical-jwt',
            CTRLQ_AUTH_JWT: 'legacy-jwt',
        };

        applyLegacyAuthEnvFallbacks(env);

        expect(env.CTRLQ_USER_DIR).toBe('CANONICAL_DIR');
        expect(env.CTRLQ_JWT).toBe('canonical-jwt');
    });
});
