import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import Home from '@/routes/Home';
import Register from '@/routes/Register';
import Login from '@/routes/Login';
import MovieScreeningDetails from '@/routes/MovieScreeningDetails';
import NotFound from '@/routes/NotFound';
import SeatPicker from '@/routes/SeatPicker';
import OrderSummary from '@/routes/OrderSummary';
import UserTickets from '@/routes/UserTickets';
import UserAccount from '@/routes/UserAccount';
import UserOrders from '@/routes/UserOrders';
import PaymentSuccess from '@/routes/PaymentSuccess';
import PaymentCancelled from '@/routes/PaymentCancelled';
import AdminMovies from '@/routes/AdminMovies';
import AdminScreenings from '@/routes/AdminScreenings';
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute/ProtectedRoute';
import { AdminRoute } from '@/features/auth/components/AdminRoute/AdminRoute';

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
						<Route path='seat-picker/:id' element={<SeatPicker />} />
						<Route path='order-summary/:id' element={<OrderSummary />} />
						<Route path='tickets' element={<UserTickets />} />
						<Route path='orders' element={<UserOrders />} />
						<Route path='account' element={<UserAccount />} />
						{/* Stripe sends the user back here after paying or cancelling. */}
						<Route path='payment/success' element={<PaymentSuccess />} />
						<Route path='payment/cancelled' element={<PaymentCancelled />} />
						<Route path='admin' element={<AdminRoute />}>
							<Route index element={<Navigate to='movies' replace />} />
							<Route path='movies' element={<AdminMovies />} />
							<Route path='screenings' element={<AdminScreenings />} />
						</Route>
					</Route>
					<Route path='*' element={<NotFound />} />
				</Routes>
			</BrowserRouter>
		</>
	);
}

export default App;
