package com.elitechess.app.engine

import kotlin.math.abs
import kotlin.random.Random

object BotAi {
    /**
     * Picks a calibrated move for the bot using material, center control, checkmate scan,
     * and blunderRate randomness matching the selected BotProfile.
     */
    fun chooseMove(state: ChessBoardState, blunderRate: Double): ChessMove? {
        val legal = state.legalMoves()
        if (legal.isEmpty()) return null

        // Immediate checkmate scan
        for (move in legal) {
            val (next, _) = state.applyMove(move)
            if (next.status() == GameStatus.CHECKMATE) return move
        }

        if (Random.nextDouble() < blunderRate) {
            return legal.random()
        }

        val scored = legal.map { move ->
            move to evaluateMove(state, move)
        }.sortedByDescending { it.second }

        val topSlice = scored.take(if (blunderRate > 0.25) 3 else 1)
        return topSlice.random().first
    }

    private fun evaluateMove(state: ChessBoardState, move: ChessMove): Int {
        val (next, record) = state.applyMove(move)
        var score = 0

        if (record.captured != null) {
            score += record.captured.type.value
        }
        if (move.promotion != null) {
            score += move.promotion.value - PieceType.PAWN.value
        }
        if (move.isCastleKingSide || move.isCastleQueenSide) {
            score += 90
        }
        if (next.status() == GameStatus.CHECK) {
            score += 45
        }

        // Encourage central control
        val distCenter = abs(move.to.row - 3.5) + abs(move.to.col - 3.5)
        score += ((7.0 - distCenter) * 8).toInt()

        // Simple 1-ply opponent capture penalty (avoid hanging material)
        val oppCaptures = next.legalMoves().mapNotNull { oppMove ->
            val target = next.pieceAt(oppMove.to)
            target?.type?.value
        }.maxOrNull() ?: 0
        score -= (oppCaptures * 0.72).toInt()

        // Tiny jitter so bots feel human
        score += Random.nextInt(-18, 19)
        return score
    }
}
