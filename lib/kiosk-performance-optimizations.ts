/**
 * Kiosk Performance Optimizations
 * 
 * This module contains performance optimization utilities for the kiosk interview system
 * including caching, lazy loading, and resource management.
 */

// ============================================================================
// Caching Utilities
// ============================================================================

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

class MemoryCache {
  private cache = new Map<string, CacheEntry<any>>();
  private maxSize = 100;
  private cleanupInterval = 5 * 60 * 1000; // 5 minutes

  constructor() {
    // Start periodic cleanup
    setInterval(() => this.cleanup(), this.cleanupInterval);
  }

  set<T>(key: string, data: T, ttl: number = 10 * 60 * 1000): void {
    // Remove oldest entries if cache is full
    if (this.cache.size >= this.maxSize) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) {
        this.cache.delete(oldestKey);
      }
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) return null;
    
    // Check if entry has expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.data;
  }

  clear(): void {
    this.cache.clear();
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key);
      }
    }
  }
}

export const kioskCache = new MemoryCache();

// ============================================================================
// Image Optimization
// ============================================================================

export const optimizeImageForUpload = async (
  file: File,
  maxWidth: number = 1920,
  maxHeight: number = 1080,
  quality: number = 0.8
): Promise<File> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      // Calculate new dimensions
      let { width, height } = img;
      
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width *= ratio;
        height *= ratio;
      }

      canvas.width = width;
      canvas.height = height;

      // Draw and compress image
      ctx?.drawImage(img, 0, 0, width, height);
      
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const optimizedFile = new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now()
            });
            resolve(optimizedFile);
          } else {
            resolve(file);
          }
        },
        'image/jpeg',
        quality
      );
    };

    img.src = URL.createObjectURL(file);
  });
};

// ============================================================================
// Debounce and Throttle Utilities
// ============================================================================

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

// ============================================================================
// Resource Preloading
// ============================================================================

export const preloadResources = async (resources: string[]): Promise<void> => {
  const promises = resources.map(resource => {
    return new Promise<void>((resolve, reject) => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.href = resource;
      
      if (resource.endsWith('.js')) {
        link.as = 'script';
      } else if (resource.endsWith('.css')) {
        link.as = 'style';
      } else if (resource.match(/\.(png|jpg|jpeg|gif|webp)$/)) {
        link.as = 'image';
      }
      
      link.onload = () => resolve();
      link.onerror = () => reject(new Error(`Failed to preload ${resource}`));
      
      document.head.appendChild(link);
    });
  });

  await Promise.allSettled(promises);
};

// ============================================================================
// Performance Monitoring
// ============================================================================

interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private observers: PerformanceObserver[] = [];

  startMonitoring(): void {
    // Monitor navigation timing
    if ('performance' in window) {
      const navObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'navigation') {
            const navEntry = entry as PerformanceNavigationTiming;
            this.recordMetric('pageLoadTime', navEntry.loadEventEnd - navEntry.loadEventStart);
          }
        }
      });
      
      navObserver.observe({ entryTypes: ['navigation'] });
      this.observers.push(navObserver);
    }

    // Monitor resource loading
    const resourceObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType === 'resource') {
          const resourceEntry = entry as PerformanceResourceTiming;
          this.recordMetric('resourceLoadTime', resourceEntry.responseEnd - resourceEntry.requestStart);
        }
      }
    });
    
    resourceObserver.observe({ entryTypes: ['resource'] });
    this.observers.push(resourceObserver);
  }

  recordMetric(name: string, value: number): void {
    this.metrics.push({
      name,
      value,
      timestamp: Date.now()
    });
  }

  getMetrics(name?: string): PerformanceMetric[] {
    if (name) {
      return this.metrics.filter(metric => metric.name === name);
    }
    return [...this.metrics];
  }

  getAverageMetric(name: string): number {
    const metrics = this.getMetrics(name);
    if (metrics.length === 0) return 0;
    
    const sum = metrics.reduce((acc, metric) => acc + metric.value, 0);
    return sum / metrics.length;
  }

  stopMonitoring(): void {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
  }
}

export const performanceMonitor = new PerformanceMonitor();

// ============================================================================
// Memory Management
// ============================================================================

export const cleanupMemory = (): void => {
  // Clear caches
  kioskCache.clear();
  
  // Clean up event listeners
  if (typeof window !== 'undefined') {
    // Force garbage collection hint for browsers that support it
    if ((window as any).gc) {
      (window as any).gc();
    }
  }
};

// ============================================================================
// Network Optimization
// ============================================================================

export const retryRequest = async <T>(
  requestFn: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> => {
  let lastError: Error;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await requestFn();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt === maxRetries) {
        throw lastError;
      }
      
      // Exponential backoff
      const backoffDelay = delay * Math.pow(2, attempt - 1);
      await new Promise(resolve => setTimeout(resolve, backoffDelay));
    }
  }
  
  throw lastError!;
};

export const batchRequests = async <T>(
  requests: Array<() => Promise<T>>,
  batchSize: number = 5,
  delay: number = 100
): Promise<T[]> => {
  const results: T[] = [];
  
  for (let i = 0; i < requests.length; i += batchSize) {
    const batch = requests.slice(i, i + batchSize);
    const batchResults = await Promise.all(batch.map(request => request()));
    results.push(...batchResults);
    
    // Add delay between batches to prevent overwhelming the server
    if (i + batchSize < requests.length) {
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  return results;
};

// ============================================================================
// Lazy Loading Utilities
// ============================================================================

export const lazyLoad = <T>(
  loader: () => Promise<T>,
  cacheKey?: string
): (() => Promise<T>) => {
  let promise: Promise<T> | null = null;
  
  return async (): Promise<T> => {
    // Check cache first
    if (cacheKey) {
      const cached = kioskCache.get<T>(cacheKey);
      if (cached) return cached;
    }
    
    if (!promise) {
      promise = loader().then(result => {
        // Cache the result
        if (cacheKey) {
          kioskCache.set(cacheKey, result);
        }
        return result;
      });
    }
    
    return promise;
  };
};

// ============================================================================
// Performance Hooks for React
// ============================================================================

export const usePerformanceTracking = (componentName: string) => {
  const startTime = Date.now();
  
  return {
    trackRender: () => {
      const renderTime = Date.now() - startTime;
      performanceMonitor.recordMetric(`${componentName}_renderTime`, renderTime);
    },
    trackInteraction: (action: string) => {
      performanceMonitor.recordMetric(`${componentName}_${action}`, Date.now());
    }
  };
};

// ============================================================================
// Initialization
// ============================================================================

export const initializePerformanceOptimizations = (): void => {
  // Start performance monitoring
  performanceMonitor.startMonitoring();
  
  // Preload critical resources
  const criticalResources = [
    '/api/kiosk/form-templates',
    '/api/kiosk/questions'
  ];
  
  preloadResources(criticalResources).catch(console.error);
  
  // Set up memory cleanup on page unload
  if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', cleanupMemory);
  }
};
