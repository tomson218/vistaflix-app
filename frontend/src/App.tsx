import '@/App.css';
import { BrowserRouter, Route, Routes } from 'react-router';
import Home from '@/routes/Home';
import Register from '@/routes/Register';
import Login from '@/routes/Login';
import MovieScreeningDetails from '@/routes/MovieScreeningDetails';
import NotFound from '@/routes/NotFound';
import SeatPicker from '@/routes/SeatPicker';
import OrderSummary from '@/routes/OrderSummary';
import UserTickets from '@/routes/UserTickets';
import UserOrders from '@/routes/UserOrders';
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute';

function App() {
	return (
		<>
			<BrowserRouter>
				<Routes>
					<Route index element={<Login />} />
					<Route path='register' element={<Register />} />
					{/* Everything except login, register and 404 requires a logged-in user. */}
					<Route element={<ProtectedRoute />}>
						<Route path='home' element={<Home />} />
						<Route path='movie-screening-details/:id' element={<MovieScreeningDetails />} />
						<Route path='movie-screening-details/:id/seats' element={<SeatPicker />} />
						<Route path='order-summary/:id' element={<OrderSummary />} />
						<Route path='tickets' element={<UserTickets />} />
						<Route path='orders' element={<UserOrders />} />
					</Route>
					<Route path='*' element={<NotFound />} />
				</Routes>
			</BrowserRouter>
		</>
	);
}

export default App;
