package com.elitechess.app.utils

import android.media.AudioManager
import android.media.ToneGenerator

object SoundFx {
    private var toneGen: ToneGenerator? = null

    private fun ensure(): ToneGenerator? {
        return try {
            if (toneGen == null) {
                toneGen = ToneGenerator(AudioManager.STREAM_MUSIC, 38)
            }
            toneGen
        } catch (_: Exception) {
            null
        }
    }

    fun play(kind: String, enabled: Boolean) {
        if (!enabled) return
        try {
            val tg = ensure() ?: return
            when (kind) {
                "move" -> tg.startTone(ToneGenerator.TONE_PROP_BEEP, 45)
                "capture" -> tg.startTone(ToneGenerator.TONE_PROP_ACK, 70)
                "win" -> tg.startTone(ToneGenerator.TONE_PROP_BEEP2, 140)
                "error" -> tg.startTone(ToneGenerator.TONE_PROP_NACK, 110)
                else -> tg.startTone(ToneGenerator.TONE_PROP_BEEP, 30)
            }
        } catch (_: Exception) {
            // Audio device unavailable on some emulators
        }
    }
}
