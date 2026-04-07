"""
Prometheus Metrics for NeuroCode AI Context Engine
Tracks HTTP requests, indexing operations, and search operations
"""

from datetime import datetime
from typing import Dict, List
import time

class MetricsCollector:
    """Collects and exposes metrics in Prometheus format"""

    def __init__(self):
        self.http_requests_total: Dict[str, int] = {}
        self.http_request_durations: List[float] = []
        self.index_operations_total: Dict[str, int] = {}
        self.search_operations_total: Dict[str, int] = {}
        self.search_durations: List[float] = []
        self.indexed_files_total: int = 0

    def record_http_request(self, method: str, path: str, status_code: int, duration: float) -> None:
        """Record HTTP request metrics"""
        key = f"{method} {path} {status_code}"
        self.http_requests_total[key] = self.http_requests_total.get(key, 0) + 1
        self.http_request_durations.append(duration)

        # Keep only last 1000 durations for memory efficiency
        if len(self.http_request_durations) > 1000:
            self.http_request_durations.pop(0)

    def record_index_operation(self, operation: str, success: bool) -> None:
        """Record indexing operation"""
        key = f"{operation}_{'success' if success else 'error'}"
        self.index_operations_total[key] = self.index_operations_total.get(key, 0) + 1

    def record_search_operation(self, query_type: str, duration: float) -> None:
        """Record search operation"""
        key = f"{query_type}_total"
        self.search_operations_total[key] = self.search_operations_total.get(key, 0) + 1
        self.search_durations.append(duration)

        # Keep only last 1000 durations for memory efficiency
        if len(self.search_durations) > 1000:
            self.search_durations.pop(0)

    def set_indexed_files(self, count: int) -> None:
        """Set total indexed files"""
        self.indexed_files_total = count

    def get_metrics_prometheus(self) -> str:
        """Get metrics in Prometheus format"""
        output = ""

        # HTTP Requests Total
        output += "# HELP http_requests_total Total HTTP requests\n"
        output += "# TYPE http_requests_total counter\n"
        for key, value in self.http_requests_total.items():
            parts = key.split(" ")
            method, path, status = parts[0], parts[1], parts[2]
            output += f'http_requests_total{{method="{method}",path="{path}",status="{status}"}} {value}\n'

        # HTTP Request Duration
        if self.http_request_durations:
            output += "# HELP http_request_duration_seconds HTTP request duration in seconds\n"
            output += "# TYPE http_request_duration_seconds histogram\n"
            sorted_durations = sorted(self.http_request_durations)
            p50 = sorted_durations[int(len(sorted_durations) * 0.5)]
            p95 = sorted_durations[int(len(sorted_durations) * 0.95)]
            p99 = sorted_durations[int(len(sorted_durations) * 0.99)]
            total_sum = sum(sorted_durations)
            count = len(sorted_durations)

            output += f'http_request_duration_seconds_bucket{{le="0.1"}} {len([d for d in sorted_durations if d <= 0.1])}\n'
            output += f'http_request_duration_seconds_bucket{{le="0.5"}} {len([d for d in sorted_durations if d <= 0.5])}\n'
            output += f'http_request_duration_seconds_bucket{{le="1.0"}} {len([d for d in sorted_durations if d <= 1.0])}\n'
            output += f'http_request_duration_seconds_bucket{{le="+Inf"}} {count}\n'
            output += f'http_request_duration_seconds_sum {total_sum}\n'
            output += f'http_request_duration_seconds_count {count}\n'

        # Index Operations Total
        output += "# HELP index_operations_total Total indexing operations\n"
        output += "# TYPE index_operations_total counter\n"
        for key, value in self.index_operations_total.items():
            output += f'index_operations_total{{operation="{key}"}} {value}\n'

        # Search Operations Total
        output += "# HELP search_operations_total Total search operations\n"
        output += "# TYPE search_operations_total counter\n"
        for key, value in self.search_operations_total.items():
            output += f'search_operations_total{{type="{key}"}} {value}\n'

        # Search Duration
        if self.search_durations:
            output += "# HELP search_duration_seconds Search operation duration in seconds\n"
            output += "# TYPE search_duration_seconds histogram\n"
            sorted_durations = sorted(self.search_durations)
            total_sum = sum(sorted_durations)
            count = len(sorted_durations)

            output += f'search_duration_seconds_bucket{{le="0.1"}} {len([d for d in sorted_durations if d <= 0.1])}\n'
            output += f'search_duration_seconds_bucket{{le="0.5"}} {len([d for d in sorted_durations if d <= 0.5])}\n'
            output += f'search_duration_seconds_bucket{{le="1.0"}} {len([d for d in sorted_durations if d <= 1.0])}\n'
            output += f'search_duration_seconds_bucket{{le="+Inf"}} {count}\n'
            output += f'search_duration_seconds_sum {total_sum}\n'
            output += f'search_duration_seconds_count {count}\n'

        # Indexed Files Total
        output += "# HELP indexed_files_total Total indexed files\n"
        output += "# TYPE indexed_files_total gauge\n"
        output += f"indexed_files_total {self.indexed_files_total}\n"

        return output

    def get_metrics_json(self) -> Dict:
        """Get metrics as JSON"""
        return {
            "http_requests": self.http_requests_total,
            "http_request_durations": {
                "count": len(self.http_request_durations),
                "avg": sum(self.http_request_durations) / len(self.http_request_durations) if self.http_request_durations else 0,
                "min": min(self.http_request_durations) if self.http_request_durations else 0,
                "max": max(self.http_request_durations) if self.http_request_durations else 0,
            },
            "index_operations": self.index_operations_total,
            "search_operations": self.search_operations_total,
            "search_durations": {
                "count": len(self.search_durations),
                "avg": sum(self.search_durations) / len(self.search_durations) if self.search_durations else 0,
                "min": min(self.search_durations) if self.search_durations else 0,
                "max": max(self.search_durations) if self.search_durations else 0,
            },
            "indexed_files_total": self.indexed_files_total,
        }

    def reset(self) -> None:
        """Reset all metrics"""
        self.http_requests_total = {}
        self.http_request_durations = []
        self.index_operations_total = {}
        self.search_operations_total = {}
        self.search_durations = []
        self.indexed_files_total = 0


# Global metrics instance
metrics_collector = MetricsCollector()


class MetricsMiddleware:
    """FastAPI middleware for tracking HTTP requests"""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        start_time = time.time()
        method = scope["method"]
        path = scope["path"]

        async def send_wrapper(message):
            if message["type"] == "http.response.start":
                status_code = message["status"]
                duration = time.time() - start_time
                metrics_collector.record_http_request(method, path, status_code, duration)
            await send(message)

        await self.app(scope, receive, send_wrapper)

