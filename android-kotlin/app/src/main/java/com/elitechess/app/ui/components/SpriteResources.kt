package com.elitechess.app.ui.components

import androidx.annotation.DrawableRes
import com.elitechess.app.R
import com.elitechess.app.data.CoachMood
import com.elitechess.app.data.CourseCategory
import com.elitechess.app.data.NavTab
import com.elitechess.app.engine.Piece

object SpriteResources {
    @DrawableRes
    fun chibi(mood: CoachMood): Int = when (mood) {
        CoachMood.CALM -> R.drawable.chibi_calm
        CoachMood.THINKING -> R.drawable.chibi_thinking
        CoachMood.HAPPY -> R.drawable.chibi_happy
        CoachMood.COACH -> R.drawable.chibi_coach
    }

    @DrawableRes
    fun navIcon(tab: NavTab): Int = when (tab) {
        NavTab.COURSES -> R.drawable.icon_courses
        NavTab.TRAIN -> R.drawable.icon_train
        NavTab.HOME -> R.drawable.icon_home
        NavTab.CHAT -> R.drawable.icon_chat
        NavTab.TOURNAMENT -> R.drawable.icon_trophy
    }

    @DrawableRes
    fun courseBadge(category: CourseCategory): Int = when (category) {
        CourseCategory.OPENINGS_WHITE -> R.drawable.badge_openings_white
        CourseCategory.FUNDAMENTALS -> R.drawable.badge_defense
        CourseCategory.OPENINGS_BLACK -> R.drawable.badge_openings_black
        CourseCategory.COUNTERS -> R.drawable.badge_counters
    }

    @DrawableRes
    fun piece(piece: Piece): Int = when (piece.spriteKey) {
        "wp" -> R.drawable.piece_wp
        "wn" -> R.drawable.piece_wn
        "wb" -> R.drawable.piece_wb
        "wr" -> R.drawable.piece_wr
        "wq" -> R.drawable.piece_wq
        "wk" -> R.drawable.piece_wk
        "bp" -> R.drawable.piece_bp
        "bn" -> R.drawable.piece_bn
        "bb" -> R.drawable.piece_bb
        "br" -> R.drawable.piece_br
        "bq" -> R.drawable.piece_bq
        else -> R.drawable.piece_bk
    }

    fun pieceSymbol(key: String): String = when (key) {
        "wp" -> "♙"; "wn" -> "♘"; "wb" -> "♗"; "wr" -> "♖"; "wq" -> "♕"; "wk" -> "♔"
        "bp" -> "♟"; "bn" -> "♞"; "bb" -> "♝"; "br" -> "♜"; "bq" -> "♛"; else -> "♚"
    }

    @DrawableRes
    fun achievement(id: String): Int = when (id) {
        "ach-flame" -> R.drawable.ach_flame
        "ach-rook" -> R.drawable.ach_rook
        else -> R.drawable.ach_crown
    }

    @DrawableRes
    fun rankBadge(tier: String): Int = when (tier) {
        "Class D" -> R.drawable.rank_d
        "Class C" -> R.drawable.rank_c
        "Class B" -> R.drawable.rank_b
        "Class A" -> R.drawable.rank_a
        "Elite" -> R.drawable.rank_elite
        else -> R.drawable.rank_d
    }
}
