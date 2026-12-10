package com.coaxn.hospitallogin.ui.dashboard

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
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
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.HowToReg
import androidx.compose.material.icons.filled.LocalHospital
import androidx.compose.material.icons.filled.PersonOff
import androidx.compose.material.icons.filled.Today
import androidx.compose.material.icons.filled.EventBusy
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.AppointmentDto
import com.coaxn.hospitallogin.network.DashboardResponse
import com.coaxn.hospitallogin.ui.common.EmptyState
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.StatusChip
import com.coaxn.hospitallogin.ui.common.UiState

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

@Composable
fun DashboardScreen(viewModel: DashboardViewModel = viewModel()) {
    val state by viewModel.state.collectAsState()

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
            Text("Overview", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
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
                    TrendChart(data.trend.map { it.count }, modifier = Modifier.fillMaxWidth().height(110.dp).padding(top = 16.dp))
                }
            }
        }

        item(span = { GridItemSpan(2) }) {
            Text("Today", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(top = 8.dp))
        }

        if (data.todaysAppointments.isEmpty()) {
            item(span = { GridItemSpan(2) }) { EmptyState("No appointments today.") }
        } else {
            items(data.todaysAppointments) { appt -> AppointmentRow(appt) }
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
            Modifier.padding(16.dp).fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = androidx.compose.ui.Alignment.CenterVertically,
        ) {
            Column(Modifier.weight(1f)) {
                Text(
                    "${appointment.startTime} · ${appointment.patient?.name ?: "Unknown patient"}",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.SemiBold,
                )
                Text(
                    appointment.doctor?.name ?: "",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            StatusChip(appointment.status)
        }
    }
}

@Composable
private fun TrendChart(values: List<Int>, modifier: Modifier = Modifier) {
    val lineColor = MaterialTheme.colorScheme.primary
    val fillBrushTop = lineColor.copy(alpha = 0.35f)
    val fillBrushBottom = lineColor.copy(alpha = 0.02f)

    Canvas(modifier = modifier) {
        if (values.isEmpty()) return@Canvas
        val maxValue = (values.maxOrNull() ?: 0).coerceAtLeast(1)
        val stepX = size.width / (values.size - 1).coerceAtLeast(1)
        val points = values.mapIndexed { index, value ->
            Offset(index * stepX, size.height - (value.toFloat() / maxValue) * size.height * 0.9f)
        }

        val fillPath = androidx.compose.ui.graphics.Path().apply {
            moveTo(points.first().x, size.height)
            points.forEach { lineTo(it.x, it.y) }
            lineTo(points.last().x, size.height)
            close()
        }
        drawPath(fillPath, brush = Brush.verticalGradient(listOf(fillBrushTop, fillBrushBottom)))

        for (i in 0 until points.size - 1) {
            drawLine(color = lineColor, start = points[i], end = points[i + 1], strokeWidth = 6f, cap = androidx.compose.ui.graphics.StrokeCap.Round)
        }
        points.forEach { drawCircle(color = lineColor, radius = 6f, center = it) }
    }
}
