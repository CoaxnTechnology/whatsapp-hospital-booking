package com.coaxn.hospitallogin.ui.dashboard

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.AppointmentDto
import com.coaxn.hospitallogin.network.DashboardResponse
import com.coaxn.hospitallogin.ui.common.EmptyState
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.UiState

private data class Stat(val label: String, val value: Int)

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
        Stat("Total today", data.summary.total),
        Stat("This week", data.thisWeekCount),
        Stat("Confirmed", data.summary.confirmed),
        Stat("Arrived", data.summary.arrived),
        Stat("Completed", data.summary.completed),
        Stat("Cancelled", data.summary.cancelled),
        Stat("No-show", data.summary.noShow),
        Stat("Active doctors", data.activeDoctorsCount),
        Stat("Total patients", data.totalPatientsCount),
    )

    LazyVerticalGrid(
        columns = GridCells.Fixed(2),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        modifier = Modifier.fillMaxSize(),
    ) {
        item(span = { androidx.compose.foundation.lazy.grid.GridItemSpan(2) }) {
            Text("Today's Appointments", style = MaterialTheme.typography.headlineSmall)
        }

        items(stats) { stat -> StatCard(stat) }

        item(span = { androidx.compose.foundation.lazy.grid.GridItemSpan(2) }) {
            Card(modifier = Modifier.fillMaxWidth().padding(top = 8.dp)) {
                Column(Modifier.padding(16.dp)) {
                    Text("Appointments — last 14 days", style = MaterialTheme.typography.titleMedium)
                    TrendChart(data.trend.map { it.count }, modifier = Modifier.fillMaxWidth().height(80.dp).padding(top = 12.dp))
                }
            }
        }

        item(span = { androidx.compose.foundation.lazy.grid.GridItemSpan(2) }) {
            Text("Today", style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(top = 8.dp))
        }

        if (data.todaysAppointments.isEmpty()) {
            item(span = { androidx.compose.foundation.lazy.grid.GridItemSpan(2) }) {
                EmptyState("No appointments today.")
            }
        } else {
            items(data.todaysAppointments) { appt -> AppointmentRow(appt) }
        }
    }
}

@Composable
private fun StatCard(stat: Stat) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp)) {
            Text(stat.value.toString(), style = MaterialTheme.typography.headlineMedium)
            Text(stat.label, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
private fun AppointmentRow(appointment: AppointmentDto) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp)) {
            Text(
                "${appointment.startTime} · ${appointment.patient?.name ?: "Unknown patient"}",
                style = MaterialTheme.typography.titleSmall,
            )
            Text(
                "${appointment.doctor?.name ?: ""} · ${appointment.status}",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}

@Composable
private fun TrendChart(values: List<Int>, modifier: Modifier = Modifier) {
    val color = MaterialTheme.colorScheme.primary
    Canvas(modifier = modifier) {
        if (values.isEmpty()) return@Canvas
        val maxValue = (values.maxOrNull() ?: 0).coerceAtLeast(1)
        val stepX = size.width / (values.size - 1).coerceAtLeast(1)
        val points = values.mapIndexed { index, value ->
            Offset(index * stepX, size.height - (value.toFloat() / maxValue) * size.height)
        }
        for (i in 0 until points.size - 1) {
            drawLine(color = color, start = points[i], end = points[i + 1], strokeWidth = 4f)
        }
        points.forEach { drawCircle(color = color, radius = 5f, center = it) }
    }
}
