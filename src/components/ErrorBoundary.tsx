import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected runtime error',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application runtime error:', error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback !== undefined) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-white text-black flex items-center justify-center p-6">
          <div className="max-w-lg w-full border-4 border-black bg-white p-8 shadow-[8px_8px_0px_0px_#000]">
            <div className="inline-block bg-bauhaus-red text-white font-black uppercase tracking-tighter text-xs px-3 py-1 border-2 border-black mb-4">
              System Fallback
            </div>
            <h1 className="text-3xl font-black uppercase tracking-tighter leading-none mb-4">
              Không thể tải giao diện
            </h1>
            <p className="font-bold text-sm leading-relaxed mb-4">
              Đã xảy ra lỗi khi khởi tạo trang trong trình duyệt hiện tại. Nếu bạn đang mở link từ Facebook, Instagram, Threads, TikTok hoặc Zalo, hãy nhấn biểu tượng <strong>•••</strong> ở góc trên và chọn <strong>Mở bằng Safari / Chrome</strong>.
            </p>
            <div className="border-2 border-black bg-bauhaus-yellow p-3 text-xs font-bold break-words mb-6">
              {this.state.errorMessage}
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={this.handleReload}
                className="bg-black text-white px-5 py-3 font-black uppercase text-xs tracking-widest border-2 border-black hover:bg-bauhaus-blue transition-colors"
              >
                Tải lại trang
              </button>
              <a
                href={typeof window !== 'undefined' ? window.location.href : '/'}
                className="bg-white text-black px-5 py-3 font-black uppercase text-xs tracking-widest border-2 border-black hover:bg-bauhaus-yellow transition-colors"
              >
                Mở lại liên kết
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
