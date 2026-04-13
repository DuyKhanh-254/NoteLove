import { LoadingScreen } from "@/components/loading-screen";

export default function ProtectedAppLoading() {
  return (
    <LoadingScreen
      quote={'"Tình yêu là khi ta cùng nhau già đi."'}
      subtitle="Đang sắp xếp lại những mảnh ký ức ấm áp."
      title="Ghi lại những khoảnh khắc..."
    />
  );
}
