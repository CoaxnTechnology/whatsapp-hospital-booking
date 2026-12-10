package com.coaxn.hospitallogin.ui.common

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp

private data class StatusColors(val background: Color, val content: Color)

private fun colorsFor(status: String): StatusColors = when (status) {
    "CONFIRMED" -> StatusColors(Color(0xFFDBEAFE), Color(0xFF1D4ED8))
    "ARRIVED" -> StatusColors(Color(0xFFFEF3C7), Color(0xFFB45309))
    "COMPLETED" -> StatusColors(Color(0xFFD1FAE5), Color(0xFF047857))
    "CANCELLED" -> StatusColors(Color(0xFFFEE2E2), Color(0xFFB91C1C))
    "NO_SHOW" -> StatusColors(Color(0xFFE5E7EB), Color(0xFF374151))
    "ACTIVE" -> StatusColors(Color(0xFFD1FAE5), Color(0xFF047857))
    "INACTIVE" -> StatusColors(Color(0xFFFEE2E2), Color(0xFFB91C1C))
    "SUSPENDED" -> StatusColors(Color(0xFFFEE2E2), Color(0xFFB91C1C))
    "DEACTIVATED" -> StatusColors(Color(0xFFE5E7EB), Color(0xFF374151))
    "TRIAL" -> StatusColors(Color(0xFFFEF3C7), Color(0xFFB45309))
    else -> StatusColors(Color(0xFFE5E7EB), Color(0xFF374151))
}

@Composable
fun StatusChip(status: String, modifier: Modifier = Modifier) {
    val colors = colorsFor(status)
    Text(
        text = status.replace("_", " "),
        color = colors.content,
        fontWeight = FontWeight.SemiBold,
        style = MaterialTheme.typography.labelMedium,
        textAlign = TextAlign.Center,
        maxLines = 1,
        modifier = modifier
            .background(colors.background, RoundedCornerShape(50))
            .padding(horizontal = 12.dp, vertical = 6.dp),
    )
}
