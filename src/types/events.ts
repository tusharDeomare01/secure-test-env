export type ProctorEventType =
  | 'copy_attempt'
  | 'paste_attempt'
  | 'cut_attempt'
  | 'right_click_attempt'
  | 'fullscreen_exit'
  | 'fullscreen_enter'
  | 'tab_hidden'
  | 'tab_visible'
  | 'window_blur'
  | 'window_focus'
  | 'timer_start'
  | 'timer_expire'
  | 'test_start'
  | 'test_submit'
  | 'test_auto_submit'
  | 'answer_change'
  | 'page_unload';

export interface EventMetadata {
  browser: string;
  focusState: string;
  [key: string]: unknown;
}

export interface ProctorEvent {
  eventType: ProctorEventType;
  timestamp: string;
  attemptId: string;
  questionId: string | null;
  metadata: EventMetadata;
}

export interface RawEventInput {
  eventType: ProctorEventType;
  questionId?: string;
  metadata?: Record<string, unknown>;
}
