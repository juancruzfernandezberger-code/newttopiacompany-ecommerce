const Loading = ({ fullScreen = false }) => {
  const containerClass = fullScreen 
    ? "fixed inset-0 flex items-center justify-center bg-white z-50"
    : "flex items-center justify-center py-20";

  return (
    <div className={containerClass}>
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-black border-t-transparent mx-auto mb-4"></div>
        <p className="text-gray-600 animate-pulse">Cargando...</p>
      </div>
    </div>
  );
};

export default Loading;