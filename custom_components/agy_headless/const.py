"""Constants for the Antigravity Headless integration."""

from __future__ import annotations

DOMAIN = "agy_headless"
PLATFORMS = [
    "sensor",
    "binary_sensor",
    "button",
    "switch",
    "number",
    "select",
    "update",
    "conversation",
    "ai_task",
    "image",
]

AGY_CLI_MANIFEST_URL = "https://antigravity-cli-auto-updater-974169037036.us-central1.run.app/manifests/linux_amd64.json"
AGY_CLI_MANIFEST_URL_TEMPLATE = "https://antigravity-cli-auto-updater-974169037036.us-central1.run.app/manifests/linux_{arch}.json"
AGY_CLI_RELEASE_URL = "https://antigravity.google/docs/changelog/?tab=cli"
ANTIGRAVITY_ANDROID_PACKAGE = "com.google.android.apps.antigravity"
ANTIGRAVITY_ANDROID_APP_URI = "app://com.google.android.apps.antigravity"
AGY_CLI_GITHUB_RELEASES_API = (
    "https://api.github.com/repos/google-antigravity/antigravity-cli/releases/latest"
)
AGY_HEADLESS_CONFIG_YAML_URL = (
    "https://raw.githubusercontent.com/FaserF/hassio-addons/master/"
    "antigravity-headless/config.yaml"
)
AGY_HEADLESS_CHANGELOG_URL = (
    "https://github.com/FaserF/hassio-addons/blob/master/"
    "antigravity-headless/CHANGELOG.md"
)
AGY_HEADLESS_CHANGELOG_RAW_URL = (
    "https://raw.githubusercontent.com/FaserF/hassio-addons/master/"
    "antigravity-headless/CHANGELOG.md"
)
AGY_HEADLESS_IMAGE = "ghcr.io/faserf/antigravity-headless:latest"

INSTANCE_TYPE_ADDON = "addon"
INSTANCE_TYPE_REMOTE = "remote"

DEFAULT_ADDON_SLUG = "antigravity-headless"
DEFAULT_ADDON_NAME = "Antigravity Home Assistant App"
DEFAULT_FALLBACK_PROVIDER = "none"

CONF_INSTANCE_TYPE = "instance_type"
CONF_ADDON_SLUG = "addon_slug"
CONF_STATUS_URL = "status_url"
CONF_API_TOKEN = "api_token"
CONF_HEALTH_SCAN_INTERVAL = "health_scan_interval"
CONF_QUOTA_SCAN_INTERVAL = "quota_scan_interval"
CONF_REFRESH_COOLDOWN = "refresh_cooldown"
CONF_NEGATIVE_CACHE_SECONDS = "negative_cache_seconds"
CONF_JITTER_SECONDS = "jitter_seconds"
CONF_ENABLE_QUOTA_PROBE = "enable_quota_probe"
CONF_FALLBACK_PROVIDER = "fallback_provider"
CONF_AUTO_SWITCH = "auto_switch"
CONF_AUTO_RESUME = "auto_resume"
CONF_VECTOR_SYNC = "vector_sync"
CONF_ALLOW_FREE_ACCOUNTS = "allow_free_accounts"
CONF_FREE_TIER_SCAN_INTERVAL = "free_tier_scan_interval"
CONF_AUTO_SYNC_INTEGRATIONS = "auto_sync_integrations"
CONF_MCPHUB_ENABLED = "mcphub_enabled"
CONF_MCPHUB_URL = "mcphub_url"
CONF_MCPHUB_API_KEY = "mcphub_api_key"
LEGACY_CONF_MCPHUB_API_KEY = "REDACTED_SECRET_19787"
CONF_PASEO_ENABLED = "paseo_enabled"
CONF_PASEO_URL = "paseo_url"
CONF_PASEO_API_KEY = "paseo_api_key"
CONF_CHAT_MODEL = "chat_model"
CONF_SYSTEM_PROMPT = "system_prompt"
CONF_HA_CHAT_PROJECT_NAME = "ha_chat_project_name"
CONF_HA_CHAT_MAX_KEEP = "ha_chat_max_keep"
CONF_HA_CHAT_ROTATE_AFTER_MESSAGES = "ha_chat_rotate_after_messages"
CONF_HA_CHAT_AUTO_CLEANUP = "ha_chat_auto_cleanup"
CONF_CLUSTER_ENABLED = "cluster_enabled"
CONF_IS_PRIMARY_NODE = "is_primary_node"
CONF_NODE_PRIORITY = "node_priority"
CONF_AUTO_RESUME_COMPACT = "auto_resume_compact"
CONF_AUTO_RESUME_COMPACT_KB = "auto_resume_compact_kb"
CONF_TOS_RECHECK_ENABLED = "tos_recheck_enabled"
CONF_CLAUDE_FALLBACK_THRESHOLD = "claude_fallback_gemini_threshold_pct"
CONF_CLAUDE_FALLBACK_MODEL = "claude_fallback_model"
CONF_MCP_ENABLED = "mcp_enabled"
CONF_MCP_API_TOKEN = "mcp_api_token"
CONF_MCP_READ_ONLY = "mcp_read_only"

CONF_SUPERVISOR_ENABLED = "supervisor_enabled"
CONF_SUPERVISOR_INTERVAL_SECONDS = "supervisor_interval_seconds"
CONF_AUTO_REPLY_ENABLED = "auto_reply_enabled"
CONF_HERMES_MANAGED_AUTO_REPLY = "hermes_managed_auto_reply"
CONF_IDLE_AUTO_REPLY_MINUTES = "idle_auto_reply_minutes"
CONF_OMNIROUTE_MODEL = "omniroute_model"
CONF_AUTO_COMPACT_ENABLED = "auto_compact_enabled"
CONF_COMPACT_THRESHOLD_PCT = "compact_threshold_pct"
CONF_AUTO_HEAL_ERRORS = "auto_heal_errors"
CONF_MAX_AUTO_RETRIES = "max_auto_retries"
CONF_EXCLUDED_ACCOUNTS = "excluded_accounts"
CONF_PREFERRED_DOMAINS = "preferred_domains"
CONF_ON_DEMAND_ENABLED = "on_demand_enabled"
CONF_IDLE_STOP_ENABLED = "idle_stop_enabled"
CONF_IDLE_STOP_MINUTES = "idle_stop_minutes"
CONF_STARTUP_GRACE_MINUTES = "startup_grace_minutes"
CONF_START_TIMEOUT_SECONDS = "start_timeout_seconds"
CONF_KEEP_AWAKE = "keep_awake"
CONF_AUTO_WAKE_ON_DISPATCH = "auto_wake_on_dispatch"
CONF_QUOTA_RESET_WATCHER_ENABLED = "quota_reset_watcher_enabled"
CONF_QUOTA_RESET_INTERVAL_HOURS = "quota_reset_interval_hours"
CONF_QUOTA_RESET_INCLUDE_FREE = "quota_reset_include_free"
CONF_QUOTA_RESET_PROVIDER = "quota_reset_provider"

DEFAULT_SUPERVISOR_ENABLED = True
DEFAULT_SUPERVISOR_INTERVAL_SECONDS = 120
DEFAULT_AUTO_REPLY_ENABLED = True
DEFAULT_HERMES_MANAGED_AUTO_REPLY = False
DEFAULT_IDLE_AUTO_REPLY_MINUTES = 30
DEFAULT_OMNIROUTE_MODEL = "auto/smart"
DEFAULT_AUTO_COMPACT_ENABLED = True
DEFAULT_COMPACT_THRESHOLD_PCT = 75
DEFAULT_AUTO_HEAL_ERRORS = True
DEFAULT_MAX_AUTO_RETRIES = 3
DEFAULT_ON_DEMAND_ENABLED = False
DEFAULT_IDLE_STOP_ENABLED = False
DEFAULT_IDLE_STOP_MINUTES = 15
DEFAULT_STARTUP_GRACE_MINUTES = 5
DEFAULT_START_TIMEOUT_SECONDS = 90
DEFAULT_KEEP_AWAKE = False
DEFAULT_AUTO_WAKE_ON_DISPATCH = True
DEFAULT_NODE_PRIORITY = "normal"
VALID_NODE_PRIORITIES = ("low", "normal", "high")
DEFAULT_AUTO_RESUME_COMPACT = True
DEFAULT_AUTO_RESUME_COMPACT_KB = 150
DEFAULT_TOS_RECHECK_ENABLED = True
DEFAULT_CLAUDE_FALLBACK_THRESHOLD = 15.0
DEFAULT_CLAUDE_FALLBACK_MODEL = "claude-sonnet-4-6"
DEFAULT_QUOTA_RESET_WATCHER_ENABLED = True
DEFAULT_QUOTA_RESET_INTERVAL_HOURS = 1
DEFAULT_QUOTA_RESET_INCLUDE_FREE = True
DEFAULT_QUOTA_RESET_PROVIDER = "auto"
DEFAULT_QUOTA_RESET_STARTUP_DELAY_SECONDS = 45
DEFAULT_QUOTA_RESET_SYNC_WINDOW_MINUTES = 45
DEFAULT_QUOTA_RESET_SYNC_MIN_ACCOUNTS = 3
DEFAULT_QUOTA_RESET_SYNC_MIN_FRACTION = 0.5
DEFAULT_QUOTA_RESET_SYNC_MIN_JUMP_PCT = 15.0
DEFAULT_QUOTA_RESET_SYNC_COOLDOWN_SECONDS = 4 * 3600

DEFAULT_HA_CHAT_PROJECT_NAME = "Home Assistant Chats"
DEFAULT_HA_CHAT_MAX_KEEP = 2
DEFAULT_HA_CHAT_ROTATE_AFTER_MESSAGES = 30
DEFAULT_HA_CHAT_AUTO_CLEANUP = True
DEFAULT_SYSTEM_PROMPT = (
    "You are Antigravity, a helpful Home Assistant AI assistant. "
    "Answer concisely in the user's language and use available Home Assistant tools when controlling devices."
)

# Fast local-only polling defaults (seconds; container enforces external API PROBE_TTL)
DEFAULT_HEALTH_SCAN_INTERVAL = (
    60  # 60s local health & log-watcher poll (0 external API calls)
)
MIN_HEALTH_SCAN_INTERVAL = 30  # 30s floor
DEFAULT_QUOTA_SCAN_INTERVAL = (
    60  # 60s local /status poll (container caches external probe)
)
MIN_QUOTA_SCAN_INTERVAL = 30  # 30s floor
DEFAULT_REFRESH_COOLDOWN = 30  # 30s manual refresh cooldown
MIN_REFRESH_COOLDOWN = 15  # 15s floor
DEFAULT_NEGATIVE_CACHE_SECONDS = 1800  # 30 min backoff on 429/errors
DEFAULT_AUTO_SWITCH_COOLDOWN = (
    900  # 15 min per-node cooldown between automatic switches
)
DEFAULT_SWITCH_RECENT_EXCLUDE_SECONDS = (
    1800  # 30 min before reconsidering a recently failed account
)
DEFAULT_JITTER_SECONDS = 30
MAX_JITTER_SECONDS = 300
DEFAULT_FREE_TIER_SCAN_INTERVAL = 604800  # 7 days
MIN_FREE_TIER_SCAN_INTERVAL = 86400  # 1 day

CACHE_STORAGE_KEY = "agy_headless_cache"
CACHE_STORAGE_VERSION = 1
POOL_STORAGE_KEY = "agy_headless_account_pool"
POOL_STORAGE_VERSION = 1
GITHUB_RELEASE_CACHE_SECONDS = 86400  # 24 hours max GitHub API query frequency
GITHUB_STORAGE_KEY = "agy_headless_github_cache"
GITHUB_STORAGE_VERSION = 1
NODE_STATE_STORAGE_KEY = "agy_headless_node_state"
NODE_STATE_STORAGE_VERSION = 1

TOS_SIGNAL_REASONS = frozenset(
    {
        "tos_violation",
        "verification_required",
        "validation_required",
        "http_403",
        "account_ineligible",
        "family_tos_ban",
    }
)
