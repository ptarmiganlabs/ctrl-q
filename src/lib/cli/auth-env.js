export const LEGACY_AUTH_ENV_FALLBACKS = [
    ['CTRLQ_USER_DIR', 'CTRLQ_AUTH_USER_DIR'],
    ['CTRLQ_USER_ID', 'CTRLQ_AUTH_USER_ID'],
    ['CTRLQ_CERT_FILE', 'CTRLQ_AUTH_CERT_FILE'],
    ['CTRLQ_CERT_KEY_FILE', 'CTRLQ_AUTH_CERT_KEY_FILE'],
    ['CTRLQ_ROOT_CERT_FILE', 'CTRLQ_AUTH_ROOT_CERT_FILE'],
    ['CTRLQ_JWT', 'CTRLQ_AUTH_JWT'],
];

/**
 * Copy legacy CTRLQ_AUTH_* auth environment variables onto their canonical
 * CTRLQ_* names when the canonical variable is unset, preserving backwards
 * compatibility for scripts that set the legacy names.
 *
 * @param {Record<string, string | undefined>} [env=process.env]
 */
export function applyLegacyAuthEnvFallbacks(env = process.env) {
    for (const [canonical, legacy] of LEGACY_AUTH_ENV_FALLBACKS) {
        if (env[canonical] === undefined && env[legacy] !== undefined) {
            env[canonical] = env[legacy];
        }
    }
}
