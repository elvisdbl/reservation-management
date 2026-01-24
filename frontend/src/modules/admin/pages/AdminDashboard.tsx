import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useGetSpaces } from '../../dashboard/hooks/useGetSpaces';
import {
  useIotTelemetry,
  useDigitalTwin,
  useAlerts,
  useUpdateDesired,
} from '../hooks/useIotData';
import { Loader } from '../../../shared/components/ui/Loader';
import { FetchingError } from '../../../shared/components/ui/FetchingError';
import { format } from 'date-fns';
import {
  Activity,
  Thermometer,
  Droplets,
  Wind,
  Users,
  Zap,
  AlertTriangle,
  CheckCircle,
  Settings,
  RefreshCw,
  Gauge,
  Building2,
  Clock,
} from 'lucide-react';

const AdminDashboard = () => {
  const { t } = useTranslation();
  const [selectedSpaceId, setSelectedSpaceId] = useState<number | null>(null);

  const toNumber = (value: number | string | null | undefined): number => {
    if (value === null || value === undefined) return 0;
    const num = typeof value === 'string' ? parseFloat(value) : value;
    return isNaN(num) ? 0 : num;
  };
  const {
    spaces,
    isLoading: spacesLoading,
    isError: spacesError,
    error: spacesErrorData,
  } = useGetSpaces(1, 100);
  const {
    data: telemetry,
    isLoading: telemetryLoading,
    isError: telemetryError,
    error: telemetryErrorData,
  } = useIotTelemetry(selectedSpaceId ?? 0);
  const {
    data: digitalTwin,
    isLoading: twinLoading,
    isError: twinError,
    error: twinErrorData,
  } = useDigitalTwin(selectedSpaceId ?? 0);
  const {
    data: alerts,
    isLoading: alertsLoading,
    isError: alertsError,
    error: alertsErrorData,
  } = useAlerts(selectedSpaceId ?? 0);
  const updateDesired = useUpdateDesired();

  const [samplingInterval, setSamplingInterval] = useState<number>(10);
  const [co2Threshold, setCo2Threshold] = useState<number>(1000);

  const selectedSpace = spaces.find(s => s.id === selectedSpaceId);

  useEffect(() => {
    if (digitalTwin?.desired) {
      setSamplingInterval(digitalTwin.desired.samplingIntervalSec || 10);
      setCo2Threshold(digitalTwin.desired.co2AlertThreshold || 1000);
    }
  }, [digitalTwin]);

  const handleUpdateDesired = () => {
    if (!selectedSpaceId) return;
    updateDesired.mutate({
      spaceId: selectedSpaceId,
      payload: {
        samplingIntervalSec: samplingInterval,
        co2_alert_threshold: co2Threshold,
      },
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Professional Header */}
      <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-purple-600 to-blue-600 p-3 rounded-lg shadow-md">
              <Gauge className="text-white" size={32} />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
                  {t('admin.title')}
                </h1>
                <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold border border-gray-200">
                  {t('admin.admin')}
                </span>
              </div>
              <p className="text-gray-600 text-base sm:text-lg">
                {t('admin.subtitle')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-100 text-green-700 rounded-full text-sm font-semibold border border-green-200">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>{t('admin.connected')}</span>
            </div>
            <div className="text-sm text-gray-600 flex items-center gap-2">
              <RefreshCw size={16} className="text-purple-600" />
              <span>{t('admin.updating')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Space Selector */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="form-control w-full">
          <label className="label pb-2">
            <span className="label-text font-semibold text-sm text-gray-700 flex items-center gap-2">
              <Building2 size={18} className="text-blue-600" />
              {t('admin.selectSpace')}
            </span>
          </label>
          <select
            className="select w-full h-11 border-gray-300 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-opacity-20"
            value={selectedSpaceId || ''}
            onChange={(e) => setSelectedSpaceId(Number(e.target.value) || null)}
            disabled={spacesLoading}
          >
            <option value="">{t('admin.chooseSpace')}</option>
            {spaces.map((space) => (
              <option key={space.id} value={space.id}>
                {space.name} - {space.place?.name}
              </option>
            ))}
          </select>
          {spacesError && (
            <p className="text-red-600 text-sm mt-2">
              {t('common.error')}: {spacesErrorData?.message || t('common.failedToLoad') + ' ' + t('navbar.spaces').toLowerCase()}
            </p>
          )}
        </div>
      </div>

      {selectedSpaceId && (
        <>
          {telemetryLoading || twinLoading || alertsLoading ? (
            <div className="flex justify-center items-center py-20">
              <Loader />
            </div>
          ) : (
            <>
              {/* Telemetry Stats */}
              {telemetry ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 hover:shadow-lg transition-all">
                    <div className="flex items-center justify-between mb-4">
                      <div className="bg-blue-100 p-3 rounded-lg">
                        <Users size={24} className="text-blue-600" />
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-gray-900">
                          {toNumber(telemetry.avgOccupancy)}
                        </div>
                        <div className="text-xs text-gray-500">{t('admin.peopleDetected')}</div>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">
                      {selectedSpace?.capacity 
                        ? `${t('admin.capacity')}: ${selectedSpace.capacity} ${t('admin.people')}` 
                        : t('admin.inThisSpace')}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 hover:shadow-lg transition-all">
                    <div className="flex items-center justify-between mb-4">
                      <div className="bg-purple-100 p-3 rounded-lg">
                        <Building2 size={24} className="text-purple-600" />
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-gray-900">
                          {selectedSpace?.capacity 
                            ? Math.round((toNumber(telemetry.avgOccupancy) / selectedSpace.capacity) * 100)
                            : 0}%
                        </div>
                        <div className="text-xs text-gray-500">{t('admin.occupation')}</div>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">
                      {toNumber(telemetry.avgOccupancy)}/{selectedSpace?.capacity || 'N/A'} {t('admin.people')}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 hover:shadow-lg transition-all">
                    <div className="flex items-center justify-between mb-4">
                      <div className="bg-green-100 p-3 rounded-lg">
                        <Thermometer size={24} className="text-green-600" />
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-gray-900">
                          {toNumber(telemetry.avgTempC).toFixed(1)}°C
                        </div>
                        <div className="text-xs text-gray-500">{t('admin.averageTemperature')}</div>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">{t('admin.averageGeneral')}</div>
                  </div>

                  <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 hover:shadow-lg transition-all">
                    <div className="flex items-center justify-between mb-4">
                      <div className="bg-orange-100 p-3 rounded-lg">
                        <Zap size={24} className="text-orange-600" />
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-gray-900">
                          {toNumber(telemetry.avgPowerW).toFixed(0)}W
                        </div>
                        <div className="text-xs text-gray-500">{t('admin.energyConsumption')}</div>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">{t('admin.averagePower')}</div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="text-center py-8">
                    <Activity size={48} className="text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">{t('admin.noTelemetry')}</p>
                    <p className="text-sm text-gray-500 mt-2">
                      {t('admin.startSimulator')}
                    </p>
                  </div>
                </div>
              )}

              {telemetryError && (
                <div className="mb-4">
                  <FetchingError
                    message={telemetryErrorData?.message || t('common.failedToLoad') + ' ' + t('admin.telemetryDetails').toLowerCase()}
                    onRetry={() => window.location.reload()}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Telemetry Details */}
                <div className="bg-white rounded-xl shadow-md border border-gray-200">
                  <div className="p-6">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-900">
                      <Activity size={24} className="text-purple-600" />
                      {t('admin.telemetryDetails')}
                    </h2>
                    {telemetry ? (
                      <div className="space-y-4">
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
                          <span className="text-gray-700 flex items-center gap-2 font-medium">
                            <Zap size={18} className="text-yellow-600" />
                            {t('admin.powerConsumption')}
                          </span>
                          <span className="font-semibold text-lg text-gray-900">
                            {toNumber(telemetry.avgPowerW).toFixed(0)}W
                          </span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
                          <span className="text-gray-700 font-medium">{t('admin.samplesCollected')}</span>
                          <span className="font-semibold text-lg bg-blue-100 text-blue-700 px-3 py-1 rounded-md">
                            {telemetry.sampleCount}
                          </span>
                        </div>
                        <div className="border-t border-gray-200 pt-4 mt-4"></div>
                        <div className="text-sm text-gray-500 flex items-center gap-2">
                          <Clock size={16} />
                          {t('admin.lastUpdated')}:{' '}
                          {telemetry.aggregatedAt ? format(new Date(telemetry.aggregatedAt), 'PPpp') : 'N/A'}
                        </div>
                      </div>
                    ) : (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <Activity size={20} className="text-blue-600 inline mr-2" />
                        <span className="text-blue-800">{t('admin.noTelemetryData')}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Digital Twin */}
                <div className="bg-white rounded-xl shadow-md border border-gray-200">
                  <div className="p-6">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-900">
                      <Settings size={24} className="text-purple-600" />
                      {t('admin.digitalTwin')}
                    </h2>
                    {digitalTwin ? (
                      <div className="space-y-6">
                        <div>
                          <h3 className="font-semibold text-sm text-gray-700 mb-3 flex items-center gap-2">
                            <CheckCircle size={16} className="text-blue-600" />
                            {t('admin.desiredState')}
                          </h3>
                          {digitalTwin.desired ? (
                            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 space-y-2">
                              <div className="flex justify-between items-center">
                                <span className="text-gray-700">{t('admin.samplingInterval')}:</span>
                                <span className="font-semibold text-blue-600">
                                  {digitalTwin.desired.samplingIntervalSec}s
                                </span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-gray-700">{t('admin.co2Threshold')}:</span>
                                <span className="font-semibold text-blue-600">
                                  {digitalTwin.desired.co2AlertThreshold} ppm
                                </span>
                              </div>
                            </div>
                          ) : (
                            <div className="text-sm text-gray-500 bg-gray-50 p-3 rounded-lg border border-gray-100">
                              {t('admin.notConfigured')}
                            </div>
                          )}
                        </div>
                        <div>
                          <h3 className="font-semibold text-sm text-gray-700 mb-3 flex items-center gap-2">
                            <Activity size={16} className="text-gray-600" />
                            {t('admin.reportedState')}
                          </h3>
                          {digitalTwin.reported ? (
                            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-2">
                              <div className="flex justify-between items-center">
                                <span className="text-gray-700">{t('admin.samplingInterval')}:</span>
                                <span className="font-semibold text-gray-900">
                                  {digitalTwin.reported.samplingIntervalSec}s
                                </span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-gray-700">{t('admin.co2Threshold')}:</span>
                                <span className="font-semibold text-gray-900">
                                  {digitalTwin.reported.co2AlertThreshold} ppm
                                </span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-gray-700">{t('admin.firmware')}:</span>
                                <span className="font-semibold text-gray-900">
                                  {digitalTwin.reported.firmwareVersion}
                                </span>
                              </div>
                              <div className="text-xs text-gray-500 mt-3 pt-3 border-t border-gray-200">
                                {t('admin.updated')}:{' '}
                                {format(
                                  new Date(digitalTwin.reported.timestamp),
                                  'PPpp',
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="text-sm text-gray-500 bg-gray-50 p-3 rounded-lg border border-gray-100">
                              {t('admin.noDataReported')}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <Settings size={20} className="text-blue-600 inline mr-2" />
                        <span className="text-blue-800">{t('admin.noDigitalTwin')}</span>
                      </div>
                    )}
                    {twinError && (
                      <div className="mt-4">
                        <p className="text-red-600 text-sm">
                          {t('common.error')}: {twinErrorData?.message || t('common.failedToLoad') + ' ' + t('admin.digitalTwin').toLowerCase()}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Alerts */}
              <div className="bg-white rounded-xl shadow-md border border-gray-200">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold flex items-center gap-2 text-gray-900">
                      <AlertTriangle size={24} className="text-red-600" />
                      {t('admin.alerts')}
                    </h2>
                    {alerts && Array.isArray(alerts) && alerts.length > 0 && (
                      <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-100 text-red-700 rounded-full text-sm font-bold border border-red-200">
                        <AlertTriangle size={16} />
                        {alerts.filter((a) => !a.resolvedAt).length}
                      </span>
                    )}
                  </div>
                  {alertsError && (
                    <div className="mb-4">
                  <FetchingError
                    message={alertsErrorData?.message || t('common.failedToLoad') + ' ' + t('admin.alerts').toLowerCase()}
                    onRetry={() => window.location.reload()}
                  />
                    </div>
                  )}
                  {alerts && Array.isArray(alerts) && alerts.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="table w-full">
                        <thead>
                          <tr className="bg-gray-50">
                            <th className="text-xs font-semibold text-gray-700 uppercase tracking-wide">{t('admin.type')}</th>
                            <th className="text-xs font-semibold text-gray-700 uppercase tracking-wide">{t('admin.startedAt')}</th>
                            <th className="text-xs font-semibold text-gray-700 uppercase tracking-wide">{t('admin.resolvedAt')}</th>
                            <th className="text-xs font-semibold text-gray-700 uppercase tracking-wide">{t('admin.status')}</th>
                            <th className="text-xs font-semibold text-gray-700 uppercase tracking-wide">{t('admin.details')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(alerts || []).map((alert) => (
                            <tr key={alert.id} className="border-b border-gray-100 hover:bg-gray-50">
                              <td>
                                <span
                                  className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold ${
                                    alert.kind === 'CO2'
                                      ? 'bg-red-100 text-red-700 border border-red-200'
                                      : alert.kind === 'OCCUPANCY_MAX'
                                        ? 'bg-yellow-100 text-yellow-700 border border-yellow-200'
                                        : 'bg-blue-100 text-blue-700 border border-blue-200'
                                  }`}
                                >
                                  {alert.kind}
                                </span>
                              </td>
                              <td className="font-medium text-gray-900">
                                {format(new Date(alert.startedAt), 'PPpp')}
                              </td>
                              <td className="font-medium text-gray-900">
                                {alert.resolvedAt
                                  ? format(new Date(alert.resolvedAt), 'PPpp')
                                  : '-'}
                              </td>
                              <td>
                                {alert.resolvedAt ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-green-100 text-green-700 rounded-md text-xs font-semibold border border-green-200">
                                    <CheckCircle size={14} />
                                    {t('admin.resolved')}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-red-100 text-red-700 rounded-md text-xs font-semibold border border-red-200">
                                    <AlertTriangle size={14} />
                                    {t('admin.active')}
                                  </span>
                                )}
                              </td>
                              <td>
                                <div className="text-xs max-w-xs">
                                  <pre className="whitespace-pre-wrap bg-gray-50 p-2 rounded border border-gray-200 text-gray-700">
                                    {JSON.stringify(alert.metaJson, null, 2)}
                                  </pre>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <CheckCircle size={24} className="text-green-600 inline mr-2" />
                      <span className="font-semibold text-green-800">
                        {t('admin.noAlerts')}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Update Desired State */}
              <div className="bg-white rounded-xl shadow-md border border-gray-200">
                <div className="p-6">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-900">
                    <Settings size={24} className="text-purple-600" />
                    {t('admin.updateConfiguration')}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="form-control">
                      <label className="label pb-2">
                        <span className="label-text font-semibold text-sm text-gray-700">
                          {t('admin.samplingInterval')}
                        </span>
                      </label>
                      <input
                        type="number"
                        className="input w-full h-11 border-gray-300 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-opacity-20"
                        value={samplingInterval}
                        onChange={(e) =>
                          setSamplingInterval(Number(e.target.value))
                        }
                        min="1"
                        max="300"
                      />
                    </div>
                    <div className="form-control">
                      <label className="label pb-2">
                        <span className="label-text font-semibold text-sm text-gray-700">
                          {t('admin.co2Threshold')}
                        </span>
                      </label>
                      <input
                        type="number"
                        className="input w-full h-11 border-gray-300 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-opacity-20"
                        value={co2Threshold}
                        onChange={(e) => setCo2Threshold(Number(e.target.value))}
                        min="0"
                        max="5000"
                      />
                    </div>
                  </div>
                  <div className="card-actions justify-end mt-6">
                    <button
                      className="btn h-11 px-6 bg-gradient-to-r from-purple-600 to-blue-600 text-white border-none hover:from-purple-700 hover:to-blue-700 shadow-md font-medium flex items-center justify-center gap-2"
                      onClick={handleUpdateDesired}
                      disabled={updateDesired.isPending}
                    >
                      {updateDesired.isPending ? (
                        <>
                          <span className="loading loading-spinner loading-sm"></span>
                          <span>{t('admin.updating')}</span>
                        </>
                      ) : (
                        <>
                          <RefreshCw size={18} className="flex-shrink-0" />
                          <span>{t('admin.updateConfig')}</span>
                        </>
                      )}
                    </button>
                  </div>
                  {updateDesired.isError && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mt-4">
                      <AlertTriangle size={20} className="text-red-600 inline mr-2" />
                      <span className="text-red-800">
                        {t('common.error')}: {updateDesired.error?.message || t('admin.updateError')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </>
      )}

      {!selectedSpaceId && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="flex flex-col items-center justify-center text-center py-16 px-6">
            <div className="mb-6">
              <Activity size={64} className="text-blue-600 mx-auto" />
            </div>
            <h3 className="text-2xl font-semibold mb-2 text-gray-900">{t('admin.selectASpace')}</h3>
            <p className="text-gray-600 max-w-md">
              {t('admin.selectSpaceMessage')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
