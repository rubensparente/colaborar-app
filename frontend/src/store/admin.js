import { defineStore } from 'pinia';
import { api } from '../utils/api';

export const useAdminStore = defineStore('admin', {
  state: () => ({ dashboard: null, users: [], logs: [], reports: [], units: [], selectedUserUnits: [] }),
  actions: {
    async loadDashboard() { this.dashboard = (await api.get('/admin/dashboard')).data; },
    async loadUsers() { this.users = (await api.get('/admin/users')).data; },
    async updateUser(id, payload) { await api.put(`/admin/users/${id}`, payload); await this.loadUsers(); },
    async loadLogs() { this.logs = (await api.get('/admin/logs')).data; },
    async loadReports() { this.reports = (await api.get('/reports')).data; },
    async updateReport(id, status) { await api.put(`/reports/${id}`, { status }); await this.loadReports(); },
    async loadUnits() { this.units = (await api.get('/admin/units')).data; },
    async createUnit(payload) { await api.post('/admin/units', payload); await this.loadUnits(); await this.loadDashboard(); },
    async updateUnit(id, payload) { await api.put(`/admin/units/${id}`, payload); await this.loadUnits(); },
    async loadUserUnits(id) { this.selectedUserUnits = (await api.get(`/admin/users/${id}/units`)).data; },
    async updateUserUnits(id, unitIds) { await api.put(`/admin/users/${id}/units`, { unitIds }); await this.loadUsers(); await this.loadUserUnits(id); }
  }
});
