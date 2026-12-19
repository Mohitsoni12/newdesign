package com.elitechess.app.engine

import kotlin.math.abs

enum class PieceColor {
    WHITE, BLACK;
    fun opposite(): PieceColor = if (this == WHITE) BLACK else WHITE
}

enum class PieceType(val fenChar: Char, val value: Int, val sanLetter: String) {
    PAWN('p', 100, ""),
    KNIGHT('n', 320, "N"),
    BISHOP('b', 330, "B"),
    ROOK('r', 500, "R"),
    QUEEN('q', 900, "Q"),
    KING('k', 20000, "K")
}

data class Piece(val color: PieceColor, val type: PieceType) {
    val spriteKey: String
        get() = "${if (color == PieceColor.WHITE) "w" else "b"}${type.fenChar}"
}

data class Square(val row: Int, val col: Int) {
    val algebraic: String get() = "${('a' + col)}${8 - row}"
    val isValid: Boolean get() = row in 0..7 && col in 0..7

    companion object {
        fun fromAlgebraic(sq: String): Square? {
            if (sq.length < 2) return null
            val col = sq[0] - 'a'
            val row = 8 - (sq[1] - '0')
            val s = Square(row, col)
            return if (s.isValid) s else null
        }
    }
}

data class ChessMove(
    val from: Square,
    val to: Square,
    val promotion: PieceType? = null,
    val isCapture: Boolean = false,
    val isEnPassant: Boolean = false,
    val isCastleKingSide: Boolean = false,
    val isCastleQueenSide: Boolean = false
)

data class CastlingRights(
    val whiteKing: Boolean = true,
    val whiteQueen: Boolean = true,
    val blackKing: Boolean = true,
    val blackQueen: Boolean = true
)

data class MoveRecord(
    val move: ChessMove,
    val san: String,
    val captured: Piece?
)

enum class GameStatus {
    IN_PROGRESS, CHECK, CHECKMATE, STALEMATE
}

class ChessBoardState private constructor(
    private val grid: Array<Array<Piece?>>,
    val turn: PieceColor,
    val castling: CastlingRights,
    val enPassant: Square?,
    val halfMoveClock: Int,
    val fullMoveNumber: Int
) {
    fun pieceAt(row: Int, col: Int): Piece? {
        if (row !in 0..7 || col !in 0..7) return null
        return grid[row][col]
    }

    fun pieceAt(sq: Square): Piece? = pieceAt(sq.row, sq.col)

    fun copyGrid(): Array<Array<Piece?>> = Array(8) { r -> Array(8) { c -> grid[r][c] } }

    fun findKing(color: PieceColor): Square? {
        for (r in 0..7) {
            for (c in 0..7) {
                val p = grid[r][c]
                if (p != null && p.color == color && p.type == PieceType.KING) {
                    return Square(r, c)
                }
            }
        }
        return null
    }

    fun isSquareAttacked(target: Square, byColor: PieceColor): Boolean {
        // Pawns
        val pawnDir = if (byColor == PieceColor.WHITE) 1 else -1
        val pawnRow = target.row + pawnDir
        for (dc in listOf(-1, 1)) {
            val p = pieceAt(pawnRow, target.col + dc)
            if (p != null && p.color == byColor && p.type == PieceType.PAWN) return true
        }
        // Knights
        for ((dr, dc) in KNIGHT_OFFSETS) {
            val p = pieceAt(target.row + dr, target.col + dc)
            if (p != null && p.color == byColor && p.type == PieceType.KNIGHT) return true
        }
        // King
        for (dr in -1..1) {
            for (dc in -1..1) {
                if (dr == 0 && dc == 0) continue
                val p = pieceAt(target.row + dr, target.col + dc)
                if (p != null && p.color == byColor && p.type == PieceType.KING) return true
            }
        }
        // Diagonals (Bishop / Queen)
        for ((dr, dc) in BISHOP_DIRS) {
            var r = target.row + dr
            var c = target.col + dc
            while (r in 0..7 && c in 0..7) {
                val p = grid[r][c]
                if (p != null) {
                    if (p.color == byColor && (p.type == PieceType.BISHOP || p.type == PieceType.QUEEN)) return true
                    break
                }
                r += dr
                c += dc
            }
        }
        // Orthogonals (Rook / Queen)
        for ((dr, dc) in ROOK_DIRS) {
            var r = target.row + dr
            var c = target.col + dc
            while (r in 0..7 && c in 0..7) {
                val p = grid[r][c]
                if (p != null) {
                    if (p.color == byColor && (p.type == PieceType.ROOK || p.type == PieceType.QUEEN)) return true
                    break
                }
                r += dr
                c += dc
            }
        }
        return false
    }

    fun isInCheck(color: PieceColor): Boolean {
        val kingSq = findKing(color) ?: return false
        return isSquareAttacked(kingSq, color.opposite())
    }

    fun legalMoves(fromSquare: Square? = null): List<ChessMove> {
        val pseudo = generatePseudoLegalMoves(fromSquare)
        return pseudo.filter { move ->
            val next = applyRaw(move)
            !next.isInCheck(turn)
        }
    }

    private fun generatePseudoLegalMoves(filterFrom: Square?): List<ChessMove> {
        val moves = mutableListOf<ChessMove>()
        for (r in 0..7) {
            for (c in 0..7) {
                if (filterFrom != null && (r != filterFrom.row || c != filterFrom.col)) continue
                val p = grid[r][c] ?: continue
                if (p.color != turn) continue
                val from = Square(r, c)
                when (p.type) {
                    PieceType.PAWN -> addPawnMoves(from, p.color, moves)
                    PieceType.KNIGHT -> addJumpMoves(from, p.color, KNIGHT_OFFSETS, moves)
                    PieceType.BISHOP -> addSlidingMoves(from, p.color, BISHOP_DIRS, moves)
                    PieceType.ROOK -> addSlidingMoves(from, p.color, ROOK_DIRS, moves)
                    PieceType.QUEEN -> {
                        addSlidingMoves(from, p.color, BISHOP_DIRS, moves)
                        addSlidingMoves(from, p.color, ROOK_DIRS, moves)
                    }
                    PieceType.KING -> addKingMoves(from, p.color, moves)
                }
            }
        }
        return moves
    }

    private fun addPawnMoves(from: Square, color: PieceColor, out: MutableList<ChessMove>) {
        val dir = if (color == PieceColor.WHITE) -1 else 1
        val startRow = if (color == PieceColor.WHITE) 6 else 1
        val promoRow = if (color == PieceColor.WHITE) 0 else 7

        val oneStep = Square(from.row + dir, from.col)
        if (oneStep.isValid && pieceAt(oneStep) == null) {
            if (oneStep.row == promoRow) {
                PROMO_TYPES.forEach { out.add(ChessMove(from, oneStep, promotion = it)) }
            } else {
                out.add(ChessMove(from, oneStep))
                val twoStep = Square(from.row + dir * 2, from.col)
                if (from.row == startRow && twoStep.isValid && pieceAt(twoStep) == null) {
                    out.add(ChessMove(from, twoStep))
                }
            }
        }

        for (dc in listOf(-1, 1)) {
            val diag = Square(from.row + dir, from.col + dc)
            if (!diag.isValid) continue
            val target = pieceAt(diag)
            if (target != null && target.color != color) {
                if (diag.row == promoRow) {
                    PROMO_TYPES.forEach {
                        out.add(ChessMove(from, diag, promotion = it, isCapture = true))
                    }
                } else {
                    out.add(ChessMove(from, diag, isCapture = true))
                }
            } else if (enPassant != null && diag == enPassant) {
                out.add(ChessMove(from, diag, isCapture = true, isEnPassant = true))
            }
        }
    }

    private fun addJumpMoves(
        from: Square,
        color: PieceColor,
        offsets: List<Pair<Int, Int>>,
        out: MutableList<ChessMove>
    ) {
        for ((dr, dc) in offsets) {
            val to = Square(from.row + dr, from.col + dc)
            if (!to.isValid) continue
            val target = pieceAt(to)
            if (target == null) {
                out.add(ChessMove(from, to))
            } else if (target.color != color) {
                out.add(ChessMove(from, to, isCapture = true))
            }
        }
    }

    private fun addSlidingMoves(
        from: Square,
        color: PieceColor,
        dirs: List<Pair<Int, Int>>,
        out: MutableList<ChessMove>
    ) {
        for ((dr, dc) in dirs) {
            var r = from.row + dr
            var c = from.col + dc
            while (r in 0..7 && c in 0..7) {
                val target = grid[r][c]
                if (target == null) {
                    out.add(ChessMove(from, Square(r, c)))
                } else {
                    if (target.color != color) {
                        out.add(ChessMove(from, Square(r, c), isCapture = true))
                    }
                    break
                }
                r += dr
                c += dc
            }
        }
    }

    private fun addKingMoves(from: Square, color: PieceColor, out: MutableList<ChessMove>) {
        for (dr in -1..1) {
            for (dc in -1..1) {
                if (dr == 0 && dc == 0) continue
                val to = Square(from.row + dr, from.col + dc)
                if (!to.isValid) continue
                val target = pieceAt(to)
                if (target == null || target.color != color) {
                    out.add(ChessMove(from, to, isCapture = target != null))
                }
            }
        }

        // Castling
        val homeRow = if (color == PieceColor.WHITE) 7 else 0
        if (from.row == homeRow && from.col == 4 && !isSquareAttacked(from, color.opposite())) {
            val canK = if (color == PieceColor.WHITE) castling.whiteKing else castling.blackKing
            val canQ = if (color == PieceColor.WHITE) castling.whiteQueen else castling.blackQueen
            val rookK = pieceAt(homeRow, 7)
            if (canK && rookK?.type == PieceType.ROOK && rookK.color == color &&
                pieceAt(homeRow, 5) == null && pieceAt(homeRow, 6) == null &&
                !isSquareAttacked(Square(homeRow, 5), color.opposite()) &&
                !isSquareAttacked(Square(homeRow, 6), color.opposite())
            ) {
                out.add(ChessMove(from, Square(homeRow, 6), isCastleKingSide = true))
            }
            val rookQ = pieceAt(homeRow, 0)
            if (canQ && rookQ?.type == PieceType.ROOK && rookQ.color == color &&
                pieceAt(homeRow, 1) == null && pieceAt(homeRow, 2) == null && pieceAt(homeRow, 3) == null &&
                !isSquareAttacked(Square(homeRow, 3), color.opposite()) &&
                !isSquareAttacked(Square(homeRow, 2), color.opposite())
            ) {
                out.add(ChessMove(from, Square(homeRow, 2), isCastleQueenSide = true))
            }
        }
    }

    fun applyMove(move: ChessMove): Pair<ChessBoardState, MoveRecord> {
        val san = buildSan(move)
        val captured = if (move.isEnPassant) {
            pieceAt(move.from.row, move.to.col)
        } else {
            pieceAt(move.to)
        }
        val next = applyRaw(move)
        return next to MoveRecord(move = move, san = san, captured = captured)
    }

    private fun applyRaw(move: ChessMove): ChessBoardState {
        val nextGrid = copyGrid()
        val moving = nextGrid[move.from.row][move.from.col]!!
        nextGrid[move.from.row][move.from.col] = null

        if (move.isEnPassant) {
            nextGrid[move.from.row][move.to.col] = null
        }

        val placed = if (move.promotion != null) {
            Piece(moving.color, move.promotion)
        } else {
            moving
        }
        nextGrid[move.to.row][move.to.col] = placed

        if (move.isCastleKingSide) {
            val r = move.from.row
            nextGrid[r][5] = nextGrid[r][7]
            nextGrid[r][7] = null
        } else if (move.isCastleQueenSide) {
            val r = move.from.row
            nextGrid[r][3] = nextGrid[r][0]
            nextGrid[r][0] = null
        }

        val nextEnPassant = if (moving.type == PieceType.PAWN && abs(move.to.row - move.from.row) == 2) {
            Square((move.from.row + move.to.row) / 2, move.from.col)
        } else null

        var wK = castling.whiteKing
        var wQ = castling.whiteQueen
        var bK = castling.blackKing
        var bQ = castling.blackQueen
        if (moving.type == PieceType.KING) {
            if (moving.color == PieceColor.WHITE) { wK = false; wQ = false } else { bK = false; bQ = false }
        }
        if (move.from == Square(7, 7) || move.to == Square(7, 7)) wK = false
        if (move.from == Square(7, 0) || move.to == Square(7, 0)) wQ = false
        if (move.from == Square(0, 7) || move.to == Square(0, 7)) bK = false
        if (move.from == Square(0, 0) || move.to == Square(0, 0)) bQ = false

        val isResetClock = moving.type == PieceType.PAWN || move.isCapture
        return ChessBoardState(
            grid = nextGrid,
            turn = turn.opposite(),
            castling = CastlingRights(wK, wQ, bK, bQ),
            enPassant = nextEnPassant,
            halfMoveClock = if (isResetClock) 0 else halfMoveClock + 1,
            fullMoveNumber = if (turn == PieceColor.BLACK) fullMoveNumber + 1 else fullMoveNumber
        )
    }

    private fun buildSan(move: ChessMove): String {
        val moving = pieceAt(move.from) ?: return ""
        val base = when {
            move.isCastleKingSide -> "O-O"
            move.isCastleQueenSide -> "O-O-O"
            moving.type == PieceType.PAWN -> {
                val prefix = if (move.isCapture) "${'a' + move.from.col}x" else ""
                val promo = if (move.promotion != null) "=${move.promotion.sanLetter}" else ""
                "$prefix${move.to.algebraic}$promo"
            }
            else -> {
                val captureMark = if (move.isCapture) "x" else ""
                val peers = legalMoves().filter {
                    it.from != move.from && it.to == move.to && pieceAt(it.from)?.type == moving.type
                }
                val disamb = when {
                    peers.isEmpty() -> ""
                    peers.none { it.from.col == move.from.col } -> "${'a' + move.from.col}"
                    peers.none { it.from.row == move.from.row } -> "${8 - move.from.row}"
                    else -> move.from.algebraic
                }
                "${moving.type.sanLetter}$disamb$captureMark${move.to.algebraic}"
            }
        }
        val next = applyRaw(move)
        val suffix = when (next.status()) {
            GameStatus.CHECKMATE -> "#"
            GameStatus.CHECK -> "+"
            else -> ""
        }
        return base + suffix
    }

    fun status(): GameStatus {
        val inCheck = isInCheck(turn)
        val hasLegal = legalMoves().isNotEmpty()
        return when {
            inCheck && !hasLegal -> GameStatus.CHECKMATE
            !inCheck && !hasLegal -> GameStatus.STALEMATE
            inCheck -> GameStatus.CHECK
            else -> GameStatus.IN_PROGRESS
        }
    }

    fun toFen(): String {
        val rows = (0..7).joinToString("/") { r ->
            var empty = 0
            val sb = StringBuilder()
            for (c in 0..7) {
                val p = grid[r][c]
                if (p == null) {
                    empty++
                } else {
                    if (empty > 0) { sb.append(empty); empty = 0 }
                    val ch = if (p.color == PieceColor.WHITE) p.type.fenChar.uppercaseChar() else p.type.fenChar
                    sb.append(ch)
                }
            }
            if (empty > 0) sb.append(empty)
            sb.toString()
        }
        val side = if (turn == PieceColor.WHITE) "w" else "b"
        val castleStr = buildString {
            if (castling.whiteKing) append('K')
            if (castling.whiteQueen) append('Q')
            if (castling.blackKing) append('k')
            if (castling.blackQueen) append('q')
            if (isEmpty()) append('-')
        }
        val ep = enPassant?.algebraic ?: "-"
        return "$rows $side $castleStr $ep $halfMoveClock $fullMoveNumber"
    }

    companion object {
        const val START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"

        private val PROMO_TYPES = listOf(PieceType.QUEEN, PieceType.ROOK, PieceType.BISHOP, PieceType.KNIGHT)
        private val KNIGHT_OFFSETS = listOf(
            -2 to -1, -2 to 1, -1 to -2, -1 to 2,
            1 to -2, 1 to 2, 2 to -1, 2 to 1
        )
        private val BISHOP_DIRS = listOf(-1 to -1, -1 to 1, 1 to -1, 1 to 1)
        private val ROOK_DIRS = listOf(-1 to 0, 1 to 0, 0 to -1, 0 to 1)

        fun fromFen(fen: String): ChessBoardState {
            return try {
                val parts = fen.trim().split(Regex("\\s+"))
                val boardRows = parts[0].split("/")
                val grid = Array(8) { Array<Piece?>(8) { null } }
                for (r in 0..7) {
                    var c = 0
                    for (ch in boardRows[r]) {
                        if (ch.isDigit()) {
                            c += ch.digitToInt()
                        } else {
                            val color = if (ch.isUpperCase()) PieceColor.WHITE else PieceColor.BLACK
                            val type = when (ch.lowercaseChar()) {
                                'p' -> PieceType.PAWN
                                'n' -> PieceType.KNIGHT
                                'b' -> PieceType.BISHOP
                                'r' -> PieceType.ROOK
                                'q' -> PieceType.QUEEN
                                'k' -> PieceType.KING
                                else -> null
                            }
                            if (type != null && c in 0..7) {
                                grid[r][c] = Piece(color, type)
                            }
                            c++
                        }
                    }
                }
                val turn = if (parts.getOrNull(1) == "b") PieceColor.BLACK else PieceColor.WHITE
                val cStr = parts.getOrNull(2) ?: "KQkq"
                val castling = CastlingRights(
                    whiteKing = 'K' in cStr,
                    whiteQueen = 'Q' in cStr,
                    blackKing = 'k' in cStr,
                    blackQueen = 'q' in cStr
                )
                val ep = parts.getOrNull(3)?.takeIf { it != "-" }?.let { Square.fromAlgebraic(it) }
                val half = parts.getOrNull(4)?.toIntOrNull() ?: 0
                val full = parts.getOrNull(5)?.toIntOrNull() ?: 1
                ChessBoardState(grid, turn, castling, ep, half, full)
            } catch (_: Exception) {
                fromFen(START_FEN)
            }
        }
    }
}
