package com.coaxn.hospitallogin.ui.users

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.UserRecordDto
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.UiState

private val ROLES = listOf("HOSPITAL_ADMIN", "RECEPTIONIST")

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun UserDetailScreen(userId: String, viewModel: UserDetailViewModel = viewModel()) {
    val state by viewModel.state.collectAsState()
    val actionError by viewModel.actionError.collectAsState()

    LaunchedEffect(userId) { viewModel.load(userId) }

    when (val s = state) {
        is UiState.Loading -> FullScreenLoading()
        is UiState.Error -> FullScreenError(s.message, onRetry = { viewModel.load(userId) })
        is UiState.Success -> UserDetailContent(s.data, actionError, viewModel, userId)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun UserDetailContent(user: UserRecordDto, actionError: String?, viewModel: UserDetailViewModel, userId: String) {
    var name by remember(user.id) { mutableStateOf(user.name) }
    var email by remember(user.id) { mutableStateOf(user.email) }
    var role by remember(user.id) { mutableStateOf(user.role) }
    var roleMenuExpanded by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text(user.name, style = MaterialTheme.typography.titleLarge)

        OutlinedTextField(name, { name = it }, label = { Text("Name") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
        OutlinedTextField(email, { email = it }, label = { Text("Email") }, modifier = Modifier.fillMaxWidth(), singleLine = true)

        ExposedDropdownMenuBox(expanded = roleMenuExpanded, onExpandedChange = { roleMenuExpanded = it }) {
            OutlinedTextField(
                value = role,
                onValueChange = {},
                readOnly = true,
                label = { Text("Role") },
                trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = roleMenuExpanded) },
                modifier = Modifier.fillMaxWidth().menuAnchor(),
            )
            DropdownMenu(expanded = roleMenuExpanded, onDismissRequest = { roleMenuExpanded = false }) {
                ROLES.forEach { r ->
                    DropdownMenuItem(text = { Text(r) }, onClick = { role = r; roleMenuExpanded = false })
                }
            }
        }

        Text("Status: ${user.status}", style = MaterialTheme.typography.bodyMedium)

        if (actionError != null) {
            Text(actionError, color = MaterialTheme.colorScheme.error)
        }

        Button(onClick = { viewModel.update(userId, name, email, role) }, modifier = Modifier.fillMaxWidth()) {
            Text("Save")
        }

        OutlinedButton(
            onClick = { viewModel.setStatus(userId, if (user.status == "ACTIVE") "INACTIVE" else "ACTIVE") },
            modifier = Modifier.fillMaxWidth(),
        ) {
            Text(if (user.status == "ACTIVE") "Deactivate" else "Activate")
        }
    }
}
