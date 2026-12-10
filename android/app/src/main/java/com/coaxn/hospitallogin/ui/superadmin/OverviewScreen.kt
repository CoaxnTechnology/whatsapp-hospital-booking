package com.coaxn.hospitallogin.ui.superadmin

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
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
import com.coaxn.hospitallogin.network.SuperAdminOverviewResponse
import com.coaxn.hospitallogin.network.TopHospitalDto
import com.coaxn.hospitallogin.ui.common.EmptyState
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.UiState

private data class Stat(val label: String, val value: Int)

@Composable
fun OverviewScreen(viewModel: OverviewViewModel = viewModel()) {
    val state by viewModel.state.collectAsState()

    when (val s = state) {
        is UiState.Loading -> FullScreenLoading()
        is UiState.Error -> FullScreenError(s.message, onRetry = viewModel::load)
        is UiState.Success -> OverviewContent(s.data)
    }
}

@Composable
private fun OverviewContent(data: SuperAdminOverviewResponse) {
    val stats = listOf(
        Stat("Total hospitals", data.metrics.totalHospitals),
        Stat("Active", data.metrics.activeHospitals),
        Stat("Suspended", data.metrics.suspendedHospitals),
        Stat("New this month", data.metrics.hospitalsThisMonth),
        Stat("Total doctors", data.metrics.totalDoctors),
        Stat("Total patients", data.metrics.totalPatients),
        Stat("Total appointments", data.metrics.totalAppointments),
    )

    LazyVerticalGrid(
        columns = GridCells.Fixed(2),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        modifier = Modifier.fillMaxSize(),
    ) {
        item(span = { GridItemSpan(2) }) {
            Text("Platform Overview", style = MaterialTheme.typography.headlineSmall)
        }

        items(stats) { stat -> StatCard(stat) }

        item(span = { GridItemSpan(2) }) {
            Card(modifier = Modifier.fillMaxWidth().padding(top = 8.dp)) {
                Column(Modifier.padding(16.dp)) {
                    Text("Appointments — last 14 days", style = MaterialTheme.typography.titleMedium)
                    TrendChart(data.trend.map { it.count }, modifier = Modifier.fillMaxWidth().height(80.dp).padding(top = 12.dp))
                }
            }
        }

        item(span = { GridItemSpan(2) }) {
            Text("Top Hospitals", style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(top = 8.dp))
        }

        if (data.topHospitals.isEmpty()) {
            item(span = { GridItemSpan(2) }) { EmptyState("No data yet.") }
        } else {
            items(data.topHospitals) { hospital -> TopHospitalRow(hospital) }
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
private fun TopHospitalRow(hospital: TopHospitalDto) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp)) {
            Text(hospital.name, style = MaterialTheme.typography.titleSmall)
            Text(
                "${hospital.appointmentCount} appointments",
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
