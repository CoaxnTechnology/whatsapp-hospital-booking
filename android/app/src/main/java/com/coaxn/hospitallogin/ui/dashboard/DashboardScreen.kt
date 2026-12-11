package com.coaxn.hospitallogin.ui.dashboard

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Event
import androidx.compose.material.icons.filled.EventBusy
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.HowToReg
import androidx.compose.material.icons.filled.LocalHospital
import androidx.compose.material.icons.filled.PersonOff
import androidx.compose.material.icons.filled.Today
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.AppointmentDto
import com.coaxn.hospitallogin.network.DashboardResponse
import com.coaxn.hospitallogin.network.DashboardSummaryDto
import com.coaxn.hospitallogin.network.TrendPointDto
import com.coaxn.hospitallogin.ui.common.EmptyState
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.PollWhileVisible
import com.coaxn.hospitallogin.ui.common.RefreshOnResume
import com.coaxn.hospitallogin.ui.common.StatusChip
import com.coaxn.hospitallogin.ui.common.UiState
import java.text.SimpleDateFormat
import java.util.Locale
import kotlin.math.ceil

private data class Stat(val label: String, val value: Int, val icon: ImageVector, val tint: Color, val tintBg: Color)

private val StatColors = listOf(
    Color(0xFF2563EB) to Color(0xFFDBEAFE),
    Color(0xFF7C3AED) to Color(0xFFEDE9FE),
    Color(0xFF059669) to Color(0xFFD1FAE5),
    Color(0xFFD97706) to Color(0xFFFEF3C7),
    Color(0xFF0891B2) to Color(0xFFCFFAFE),
    Color(0xFFDB2777) to Color(0xFFFCE7F3),
    Color(0xFFDC2626) to Color(0xFFFEE2E2),
    Color(0xFF4F46E5) to Color(0xFFE0E7FF),
    Color(0xFF65A30D) to Color(0xFFECFCCB),
)

private val ISO_FORMAT = SimpleDateFormat("yyyy-MM-dd", Locale.US)
private val TREND_LABEL_FORMAT = SimpleDateFormat("d MMM", Locale.US)

private fun formatTrendLabel(iso: String): String =
    try {
        TREND_LABEL_FORMAT.format(ISO_FORMAT.parse(iso.take(10))!!)
    } catch (e: Exception) {
        iso
    }

private fun niceMax(maxValue: Int, steps: Int): Int {
    if (maxValue <= 0) return steps
    return (ceil(maxValue.toDouble() / steps).toInt().coerceAtLeast(1)) * steps
}

@Composable
fun DashboardScreen(viewModel: DashboardViewModel = viewModel()) {
    val state by viewModel.state.collectAsState()
    RefreshOnResume(viewModel::reloadOnResume)
    PollWhileVisible { viewModel.load(silent = true) }

    when (val s = state) {
        is UiState.Loading -> FullScreenLoading()
        is UiState.Error -> FullScreenError(s.message, onRetry = viewModel::load)
        is UiState.Success -> DashboardContent(s.data)
    }
}

@Composable
private fun DashboardContent(data: DashboardResponse) {
    val stats = listOf(
        Stat("Total today", data.summary.total, Icons.Filled.Today, StatColors[0].first, StatColors[0].second),
        Stat("This week", data.thisWeekCount, Icons.Filled.CalendarMonth, StatColors[1].first, StatColors[1].second),
        Stat("Confirmed", data.summary.confirmed, Icons.Filled.CheckCircle, StatColors[2].first, StatColors[2].second),
        Stat("Arrived", data.summary.arrived, Icons.Filled.HowToReg, StatColors[3].first, StatColors[3].second),
        Stat("Completed", data.summary.completed, Icons.Filled.CheckCircle, StatColors[4].first, StatColors[4].second),
        Stat("Cancelled", data.summary.cancelled, Icons.Filled.EventBusy, StatColors[6].first, StatColors[6].second),
        Stat("No-show", data.summary.noShow, Icons.Filled.PersonOff, StatColors[5].first, StatColors[5].second),
        Stat("Active doctors", data.activeDoctorsCount, Icons.Filled.LocalHospital, StatColors[7].first, StatColors[7].second),
        Stat("Total patients", data.totalPatientsCount, Icons.Filled.Groups, StatColors[8].first, StatColors[8].second),
    )

    LazyVerticalGrid(
        columns = GridCells.Fixed(2),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        modifier = Modifier.fillMaxSize(),
    ) {
        item(span = { GridItemSpan(2) }) {
            Column {
                Text("Overview", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                Text(
                    "Your hospital at a glance.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        items(stats) { stat -> StatCard(stat) }

        item(span = { GridItemSpan(2) }) {
            Card(
                modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
                shape = RoundedCornerShape(20.dp),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
            ) {
                Column(Modifier.padding(16.dp)) {
                    Text("Appointments — last 14 days", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                    TrendBarChart(data.trend, modifier = Modifier.fillMaxWidth().height(220.dp).padding(top = 16.dp))
                }
            }
        }

        item(span = { GridItemSpan(2) }) {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(20.dp),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
            ) {
                Column(Modifier.padding(16.dp)) {
                    Text("Today's status breakdown", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                    StatusBreakdownChart(data.summary, modifier = Modifier.fillMaxWidth().height(200.dp).padding(top = 16.dp))
                }
            }
        }

        item(span = { GridItemSpan(2) }) {
            Text("Today", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(top = 8.dp))
        }

        if (data.todaysAppointments.isEmpty()) {
            item(span = { GridItemSpan(2) }) { EmptyState("No appointments today.") }
        } else {
            items(data.todaysAppointments, span = { GridItemSpan(2) }) { appt -> AppointmentRow(appt) }
        }
    }
}

@Composable
private fun StatCard(stat: Stat) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(18.dp),
        colors = CardDefaults.cardColors(containerColor = stat.tintBg),
        elevation = CardDefaults.cardElevation(defaultElevation = 0.dp),
    ) {
        Column(Modifier.padding(16.dp)) {
            Icon(
                stat.icon,
                contentDescription = null,
                tint = stat.tint,
                modifier = Modifier.size(22.dp),
            )
            Text(
                stat.value.toString(),
                style = MaterialTheme.typography.headlineMedium,
                fontWeight = FontWeight.Bold,
                color = stat.tint,
                modifier = Modifier.padding(top = 8.dp),
            )
            Text(stat.label, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
private fun AppointmentRow(appointment: AppointmentDto) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Row(
            Modifier.padding(14.dp).fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = androidx.compose.ui.Alignment.CenterVertically,
        ) {
            Box(
                modifier = Modifier.size(40.dp).clip(CircleShape).background(MaterialTheme.colorScheme.primaryContainer),
                contentAlignment = androidx.compose.ui.Alignment.Center,
            ) {
                Icon(Icons.Filled.Event, contentDescription = null, tint = MaterialTheme.colorScheme.onPrimaryContainer, modifier = Modifier.size(18.dp))
            }
            Column(Modifier.weight(1f)) {
                Text(
                    "${appointment.startTime} · ${appointment.patient?.name ?: "Unknown patient"}",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                )
                Text(
                    appointment.doctor?.name ?: "",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                )
            }
            StatusChip(appointment.status)
        }
    }
}

@Composable
private fun TrendBarChart(trend: List<TrendPointDto>, modifier: Modifier = Modifier) {
    val barColor = MaterialTheme.colorScheme.primary
    val gridColor = MaterialTheme.colorScheme.outlineVariant
    val labelColor = MaterialTheme.colorScheme.onSurfaceVariant
    val textMeasurer = rememberTextMeasurer()
    val density = LocalDensity.current

    Canvas(modifier = modifier) {
        if (trend.isEmpty()) return@Canvas
        val values = trend.map { it.count }
        val steps = 4
        val maxValue = niceMax(values.maxOrNull() ?: 0, steps)

        val leftMargin = with(density) { 22.dp.toPx() }
        val bottomMargin = with(density) { 18.dp.toPx() }
        val chartWidth = size.width - leftMargin
        val chartHeight = size.height - bottomMargin

        for (i in 0..steps) {
            val value = maxValue * i / steps
            val y = chartHeight - (chartHeight * i / steps)
            drawLine(gridColor, Offset(leftMargin, y), Offset(size.width, y), strokeWidth = 1.5f)
            val label = textMeasurer.measure(value.toString(), style = TextStyle(fontSize = 10.sp, color = labelColor))
            drawText(label, topLeft = Offset(0f, (y - label.size.height / 2).coerceAtLeast(0f)))
        }

        val slotWidth = chartWidth / values.size
        val barWidth = slotWidth * 0.5f
        values.forEachIndexed { index, value ->
            val barHeight = if (maxValue == 0) 0f else (value.toFloat() / maxValue) * chartHeight
            val x = leftMargin + index * slotWidth + (slotWidth - barWidth) / 2
            drawRect(
                color = barColor,
                topLeft = Offset(x, chartHeight - barHeight),
                size = Size(barWidth, barHeight),
            )
        }

        val labelEvery = (values.size / 5).coerceAtLeast(1)
        trend.forEachIndexed { index, point ->
            if (index % labelEvery == 0) {
                val text = formatTrendLabel(point.date)
                val measured = textMeasurer.measure(text, style = TextStyle(fontSize = 9.sp, color = labelColor))
                val x = (leftMargin + index * slotWidth + slotWidth / 2 - measured.size.width / 2)
                    .coerceIn(leftMargin, size.width - measured.size.width)
                drawText(measured, topLeft = Offset(x, chartHeight + 4))
            }
        }
    }
}

@Composable
private fun StatusBreakdownChart(summary: DashboardSummaryDto, modifier: Modifier = Modifier) {
    val labelColor = MaterialTheme.colorScheme.onSurfaceVariant
    val gridColor = MaterialTheme.colorScheme.outlineVariant
    val textMeasurer = rememberTextMeasurer()
    val density = LocalDensity.current

    val bars = listOf(
        Triple("Confirmed", summary.confirmed, Color(0xFF1D4ED8)),
        Triple("Arrived", summary.arrived, Color(0xFFB45309)),
        Triple("Completed", summary.completed, Color(0xFF047857)),
        Triple("Cancelled", summary.cancelled, Color(0xFFB91C1C)),
        Triple("No-show", summary.noShow, Color(0xFF374151)),
    )

    Canvas(modifier = modifier) {
        val steps = 4
        val maxValue = niceMax(bars.maxOf { it.second }, steps)

        val leftMargin = with(density) { 78.dp.toPx() }
        val bottomMargin = with(density) { 18.dp.toPx() }
        val chartWidth = size.width - leftMargin
        val chartHeight = size.height - bottomMargin
        val rowHeight = chartHeight / bars.size

        for (i in 0..steps) {
            val x = leftMargin + chartWidth * i / steps
            drawLine(gridColor, Offset(x, 0f), Offset(x, chartHeight), strokeWidth = 1.5f)
            val label = textMeasurer.measure((maxValue * i / steps).toString(), style = TextStyle(fontSize = 10.sp, color = labelColor))
            val labelX = (x - label.size.width / 2).coerceIn(0f, size.width - label.size.width)
            drawText(label, topLeft = Offset(labelX, chartHeight + 4))
        }

        bars.forEachIndexed { index, (label, value, color) ->
            val barHeight = rowHeight * 0.4f
            val y = rowHeight * index + (rowHeight - barHeight) / 2
            val barWidth = if (maxValue == 0) 0f else (value.toFloat() / maxValue) * chartWidth

            val labelMeasured = textMeasurer.measure(label, style = TextStyle(fontSize = 11.sp, color = labelColor))
            drawText(labelMeasured, topLeft = Offset(0f, y + barHeight / 2 - labelMeasured.size.height / 2))

            drawRoundRect(
                color = color,
                topLeft = Offset(leftMargin, y),
                size = Size(barWidth.coerceAtLeast(0f), barHeight),
                cornerRadius = androidx.compose.ui.geometry.CornerRadius(6f, 6f),
            )

            if (value > 0) {
                val valueMeasured = textMeasurer.measure(value.toString(), style = TextStyle(fontSize = 11.sp, color = labelColor))
                drawText(valueMeasured, topLeft = Offset(leftMargin + barWidth + 6, y + barHeight / 2 - valueMeasured.size.height / 2))
            }
        }
    }
}
