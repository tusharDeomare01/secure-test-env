export const BATCH_INTERVAL_MS = 7000;
export const BATCH_SIZE_LIMIT = 20;
export const DEFAULT_DURATION_MINUTES = 30;

export const TAB_SWITCH_WARNING_THRESHOLD = 3;
export const TAB_SWITCH_CRITICAL_THRESHOLD = 5;

export const VIOLATION_LABELS: Record<string, string> = {
  copy_attempt: 'Copy',
  paste_attempt: 'Paste',
  cut_attempt: 'Cut',
  right_click_attempt: 'Right-click',
  fullscreen_exit: 'Fullscreen exit',
  tab_hidden: 'Tab switch',
  window_blur: 'Window blur',
};

export const EVENT_SEVERITY: Record<string, 'low' | 'medium' | 'high'> = {
  copy_attempt: 'high',
  paste_attempt: 'high',
  cut_attempt: 'high',
  right_click_attempt: 'medium',
  fullscreen_exit: 'high',
  fullscreen_enter: 'low',
  tab_hidden: 'high',
  tab_visible: 'low',
  window_blur: 'medium',
  window_focus: 'low',
  timer_start: 'low',
  timer_expire: 'high',
  test_start: 'low',
  test_submit: 'low',
  test_auto_submit: 'medium',
  answer_change: 'low',
  page_unload: 'medium',
};
