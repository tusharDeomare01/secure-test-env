import { z } from 'zod';

export const proctorEventSchema = z.object({
  eventType: z.enum([
    'copy_attempt',
    'paste_attempt',
    'cut_attempt',
    'right_click_attempt',
    'fullscreen_exit',
    'fullscreen_enter',
    'tab_hidden',
    'tab_visible',
    'window_blur',
    'window_focus',
    'timer_start',
    'timer_expire',
    'test_start',
    'test_submit',
    'test_auto_submit',
    'answer_change',
    'page_unload',
  ]),
  timestamp: z.string(),
  attemptId: z.string().min(1),
  questionId: z.string().nullable(),
  metadata: z.record(z.string(), z.unknown()),
});

export const eventBatchSchema = z.object({
  events: z.array(proctorEventSchema).min(1).max(100),
});
