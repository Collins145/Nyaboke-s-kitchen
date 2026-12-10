import React, { useState, useEffect } from 'react';
import UserDashboardLayout from '../components/UserDashboardLayout';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import { FaCreditCard, FaLock, FaShieldAlt, FaMobileAlt, FaMoneyBillWave, FaTag } from 'react-icons/fa';
import { API_URL } from '../api';

const Payment = () => {
    const userId = localStorage.getItem("userId");
    const navigate = useNavigate();

    const [paymentmode, setPaymentMode] = useState('cod');
    const [address, setAddress] = useState('');
    const [upiId, UpiId] = useState('');
    const [mpesaPhone, setMpesaPhone] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [processingStep, setProcessingStep] = useState('');
    const [mpesaWaiting, setMpesaWaiting] = useState(false);
    const [cartTotal, setCartTotal] = useState(0);
    const [cartItemCount, setCartItemCount] = useState(0);
    const [isCartLoading, setIsCartLoading] = useState(true);
    const [zones, setZones] = useState([]);
    const [zoneId, setZoneId] = useState('');
    const [couponInput, setCouponInput] = useState('');
    const [couponDiscount, setCouponDiscount] = useState(0);
    const [couponMsg, setCouponMsg] = useState('');
    const [cardDetails, setCardDetails] = useState({
        cardNumber: '',
        expiry: '',
        cvv: '',
        cardHolder: ''
    });

    useEffect(() => {
        if (!userId) {
            navigate('/login');
            return;
        }
        fetch(`${API_URL}/api/cart/${userId}/`)
            .then(res => {
                if (!res.ok) throw new Error('Could not load cart');
                return res.json();
            })
            .then(data => {
                const items = Array.isArray(data) ? data : [];
                setCartItemCount(items.length);
                const total = items.reduce(
                    (sum, item) => sum + parseFloat(item.food.price) * item.quantity, 0
                );
                setCartTotal(total);
            })
            .catch(err => {
                console.error('Error fetching cart total:', err);
                toast.error('Could not load your cart. Please try again.');
            })
            .finally(() => setIsCartLoading(false));

        fetch(`${API_URL}/api/delivery-zones/`)
            .then(res => res.json())
            .then(data => setZones(Array.isArray(data) ? data : []))
            .catch(() => setZones([]));
    }, [userId, navigate]);

    const selectedZone = zones.find(z => String(z.id) === String(zoneId));
    const deliveryFee = selectedZone ? parseFloat(selectedZone.fee) : 0;
    const grandTotal = Math.max(cartTotal + deliveryFee - couponDiscount, 0);

    const applyCoupon = async () => {
        if (!couponInput.trim()) return;
        try {
            const res = await fetch(`${API_URL}/api/validate-coupon/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: couponInput.trim(), subtotal: cartTotal }),
            });
            const data = await res.json();
            if (res.ok) {
                setCouponDiscount(parseFloat(data.discount));
                setCouponMsg(`Coupon applied — you saved KSh ${parseFloat(data.discount).toFixed(2)}`);
                toast.success('Coupon applied!');
            } else {
                setCouponDiscount(0);
                setCouponMsg(data.message || 'Coupon could not be applied');
                toast.error(data.message || 'Invalid coupon');
            }
        } catch {
            setCouponMsg('Could not check coupon right now');
        }
    };

    const handleCardChange = (e) => {
        let { name, value } = e.target;
        if (name === 'cardNumber') {
            value = value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().substr(0, 19);
        } else if (name === 'expiry') {
            value = value.replace(/\D/g, '').replace(/^(\d{2})/, '$1/').substr(0, 5);
        } else if (name === 'cvv') {
            value = value.replace(/\D/g, '').substr(0, 4);
        }
        setCardDetails({ ...cardDetails, [name]: value });
    };

    const handlePlaceOrder = async () => {
        if (isCartLoading) return;
        if (cartItemCount === 0) {
            toast.error('Your cart is empty. Add items before checkout.');
            return;
        }
        if (!address.trim()) {
            toast.error('Please enter a delivery address');
            return;
        }

        if (paymentmode === 'mpesa') {
            if (!/^0(7|1)\d{8}$/.test(mpesaPhone.trim())) {
                toast.error('Enter a valid Safaricom number e.g. 0712345678');
                return;
            }
            await handleMpesaOrder();
            return;
        }

        if (paymentmode === 'online') {
            const { cardNumber, expiry, cvv } = cardDetails;
            if (!cardNumber || !expiry || !cvv) {
                toast.error('Please fill in all card details');
                return;
            }
        } else if (paymentmode === 'upi' && !upiId.trim()) {
            toast.error('Please enter a valid UPI ID');
            return;
        }

        // Simulate Gateway Processing UI (Myntra Style)
        setIsProcessing(true);
        setProcessingStep('Initializing secure connection...');

        setTimeout(() => {
            setProcessingStep('Authorizing payment with bank...');
        }, 1200);

        setTimeout(async () => {
            setProcessingStep('Finalizing order...');
            try {
                const response = await fetch(`${API_URL}/api/place_order/`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        userID: userId,
                        address: address,
                        zone_id: zoneId || null,
                        coupon_code: couponDiscount > 0 ? couponInput.trim() : '',
                        paymentmode: paymentmode === 'upi' ? 'online' : paymentmode,
                        cardNumber: paymentmode === 'online' ? cardDetails.cardNumber : '',
                        expiry: paymentmode === 'online' ? cardDetails.expiry : '',
                    }),
                });

                const data = await response.json();
                setIsProcessing(false);

                if (response.status === 201) {
                    toast.success('Order Placed Successfully!');
                    setTimeout(() => navigate('/my-orders'), 1500);
                } else {
                    toast.error(data.message || 'Payment failed. Try again.');
                }
            } catch (error) {
                setIsProcessing(false);
                toast.error('Server error. Please try again later.');
            }
        }, 2800);
    };

    const handleMpesaOrder = async () => {
        setIsProcessing(true);
        setProcessingStep('Sending M-PESA request to your phone...');

        try {
            const res = await fetch(`${API_URL}/api/mpesa/checkout/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userID: userId,
                    address: address,
                    phone_number: mpesaPhone.trim(),
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                setIsProcessing(false);
                toast.error(data.message || 'Could not start M-PESA payment');
                return;
            }

            setProcessingStep('Requesting payment prompt...');
            setIsProcessing(false);
            setMpesaWaiting(true);
            const checkoutId = data.checkout_request_id;
            const maxTries = 60;
            for (let i = 0; i < maxTries; i++) {
                await new Promise((r) => setTimeout(r, 3000));
                const statusRes = await fetch(`${API_URL}/api/mpesa/status/${checkoutId}/`);
                const status = await statusRes.json();
                if (!statusRes.ok) {
                    setMpesaWaiting(false);
                    toast.error(status.message || 'Could not check M-PESA payment status');
                    return;
                }
                if (status.status === 'success') {
                    setMpesaWaiting(false);
                    toast.success(`Payment received! Receipt: ${status.mpesa_receipt_number}`);
                    setTimeout(() => navigate('/my-orders'), 2000);
                    return;
                }
                if (status.status === 'failed' || status.status === 'cancelled') {
                    setMpesaWaiting(false);
                    toast.error(status.result_desc || 'Payment was not completed');
                    return;
                }
            }
            setMpesaWaiting(false);
            toast.error('M-PESA request timed out. Please try again.');
        } catch (error) {
            setMpesaWaiting(false);
            setIsProcessing(false);
            toast.error('Could not reach the checkout server. Your cart has not been submitted.');
        }
    };

    return (
        <UserDashboardLayout>
            <ToastContainer position="top-right" autoClose={3000} />

            {/* Gateway Processing Modal Overlay */}
            {isProcessing && (
                <div className='nk-modal-overlay'>
                    <div className="spinner-border text-warning mb-3" style={{ width: '3rem', height: '3rem' }} role="status"></div>
                    <h4 className="fw-bold text-white">Processing Secure Transaction</h4>
                    <p className="opacity-75 text-white">{processingStep}</p>
                    <p className="small opacity-50 text-white"><FaLock className="me-1" /> Secured by Nyaboke's Kitchen</p>
                </div>
            )}

            {/* M-PESA Waiting Modal */}
            {mpesaWaiting && (
                <div className='nk-modal-overlay'>
                    <div className="spinner-border text-warning mb-3" style={{ width: '3rem', height: '3rem' }} role="status"></div>
                    <h4 className="fw-bold text-white">Check your phone</h4>
                    <p className="opacity-75 text-white">An M-PESA prompt has been sent to {mpesaPhone}. Enter your PIN to complete payment.</p>
                    <p className="small opacity-50 text-white">Waiting for confirmation...</p>
                </div>
            )}

            <div className='nk-payment-page'>
                <div className='container py-5'>
                    <div className="nk-page-head text-center mb-5">
                        <span className='nk-eyebrow d-block'>Checkout</span>
                        <h2 className='nk-page-title mb-2'>
                            <FaShieldAlt className="text-orange me-2" /> Safe & Secure Payments
                        </h2>
                        <p className="text-muted mb-0">Complete your order in two quick steps</p>
                    </div>

                    <div className='row justify-content-center g-4'>
                        {/* Left: address + payment mode */}
                        <div className='col-lg-7'>
                            <div className='nk-pay-card'>
                                {/* Address Section */}
                                <div className='mb-4'>
                                    <label className='nk-step-label'>1. Delivery Address</label>
                                    <textarea
                                        className='form-control nk-pay-input'
                                        rows='2'
                                        placeholder='Enter your house no, street, landmark, city...'
                                        value={address}
                                        onChange={(e) => setAddress(e.target.value)}
                                    ></textarea>

                                    <label className='nk-step-label mt-3'>Delivery Zone</label>
                                    <select
                                        className='form-control nk-pay-input'
                                        value={zoneId}
                                        onChange={(e) => setZoneId(e.target.value)}
                                    >
                                        <option value=''>Select your area…</option>
                                        {zones.map((z) => (
                                            <option key={z.id} value={z.id}>
                                                {z.name} — KSh {parseFloat(z.fee).toFixed(2)}
                                            </option>
                                        ))}
                                    </select>
                                    {zones.length === 0 && (
                                        <div className='form-text text-muted small mt-1'>Standard delivery areas loading…</div>
                                    )}

                                    <label className='nk-step-label mt-3'>Coupon Code</label>
                                    <div className='d-flex gap-2'>
                                        <input
                                            type='text'
                                            className='form-control nk-pay-input'
                                            placeholder='e.g. NYABOKE10'
                                            value={couponInput}
                                            onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                                        />
                                        <button
                                            type='button'
                                            className='nk-btn-plain d-flex align-items-center px-3'
                                            onClick={applyCoupon}
                                            disabled={!couponInput.trim() || isCartLoading || cartItemCount === 0}
                                        >
                                            <FaTag className='me-1' /> Apply
                                        </button>
                                    </div>
                                    {couponMsg && <div className='form-text small mt-1'>{couponMsg}</div>}
                                </div>

                                <hr className="nk-pay-divider" />

                                {/* Payment Options Heading */}
                                <label className='nk-step-label d-block mb-3'>2. Select Payment Mode</label>

                                <div className='row g-3 mb-4'>
                                    {/* M-PESA Option */}
                                    <div className='col-md-6'>
                                        <div
                                            className={`nk-pay-option ${paymentmode === 'mpesa' ? 'active' : ''}`}
                                            onClick={() => setPaymentMode('mpesa')}
                                        >
                                            <FaMobileAlt size={22} className="text-orange mb-2" />
                                            <div>M-PESA</div>
                                            <div className='nk-pay-option-sub'>Prompt on your phone</div>
                                        </div>
                                    </div>

                                    {/* COD Option */}
                                    <div className='col-md-6'>
                                        <div
                                            className={`nk-pay-option ${paymentmode === 'cod' ? 'active' : ''}`}
                                            onClick={() => setPaymentMode('cod')}
                                        >
                                            <FaMoneyBillWave size={22} className="text-orange mb-2" />
                                            <div>Cash on Delivery</div>
                                            <div className='nk-pay-option-sub'>Pay when it arrives</div>
                                        </div>
                                    </div>

                                    {/* UPI Option */}
                                    <div className='col-md-6'>
                                        <div
                                            className={`nk-pay-option ${paymentmode === 'upi' ? 'active' : ''}`}
                                            onClick={() => setPaymentMode('upi')}
                                        >
                                            <FaMobileAlt size={22} className="text-orange mb-2" />
                                            <div>UPI</div>
                                            <div className='nk-pay-option-sub'>GPay / PhonePe</div>
                                        </div>
                                    </div>

                                    {/* Card Option */}
                                    <div className='col-md-6'>
                                        <div
                                            className={`nk-pay-option ${paymentmode === 'online' ? 'active' : ''}`}
                                            onClick={() => setPaymentMode('online')}
                                        >
                                            <FaCreditCard size={22} className="text-orange mb-2" />
                                            <div>Card</div>
                                            <div className='nk-pay-option-sub'>Credit / Debit</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Dynamic Sub-forms based on payment mode */}
                                {paymentmode === 'mpesa' && (
                                    <div className='nk-pay-subform'>
                                        <label className='form-label small fw-bold text-navy'>M-PESA Phone Number</label>
                                        <input
                                            type='text' className='form-control nk-pay-input'
                                            placeholder='07XX XXX XXX'
                                            value={mpesaPhone}
                                            onChange={(e) => setMpesaPhone(e.target.value.replace(/\D/g, '').substr(0, 10))}
                                        />
                                        <div className="form-text text-muted small mt-1">A payment prompt will pop up on this phone. Enter your M-PESA PIN to pay.</div>
                                    </div>
                                )}

                                {paymentmode === 'upi' && (
                                    <div className='nk-pay-subform'>
                                        <label className='form-label small fw-bold text-navy'>Enter UPI ID / VPA</label>
                                        <input
                                            type='text' className='form-control nk-pay-input'
                                            placeholder='username@okhdfcbank / username@ybl'
                                            value={upiId} onChange={(e) => UpiId(e.target.value)}
                                        />
                                        <div className="form-text text-muted small mt-1">A collect request will be sent to your UPI app.</div>
                                    </div>
                                )}

                                {paymentmode === 'online' && (
                                    <div className='nk-pay-subform'>
                                        <div className='row g-3'>
                                            <div className='col-12'>
                                                <label className='form-label small fw-bold text-navy'>Cardholder Name</label>
                                                <input
                                                    type='text' name="cardHolder" className='form-control nk-pay-input'
                                                    placeholder='Your full name'
                                                    value={cardDetails.cardHolder} onChange={handleCardChange}
                                                />
                                            </div>
                                            <div className='col-12'>
                                                <label className='form-label small fw-bold text-navy'>Card Number</label>
                                                <input
                                                    type='text' name="cardNumber" className='form-control nk-pay-input font-monospace'
                                                    placeholder='4532 •••• •••• 8921' maxLength="19"
                                                    value={cardDetails.cardNumber} onChange={handleCardChange}
                                                />
                                            </div>
                                            <div className='col-md-6'>
                                                <label className='form-label small fw-bold text-navy'>Valid Through (Expiry)</label>
                                                <input
                                                    type='text' name="expiry" className='form-control nk-pay-input'
                                                    placeholder='MM/YY' maxLength="5"
                                                    value={cardDetails.expiry} onChange={handleCardChange}
                                                />
                                            </div>
                                            <div className='col-md-6'>
                                                <label className='form-label small fw-bold text-navy'>CVV</label>
                                                <input
                                                    type='password' name="cvv" className='form-control nk-pay-input'
                                                    placeholder='CVV' maxLength="4"
                                                    value={cardDetails.cvv} onChange={handleCardChange}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <button className='nk-btn-orange w-100 border-0 d-flex align-items-center justify-content-center py-3 mt-3' onClick={handlePlaceOrder} disabled={isCartLoading || cartItemCount === 0 || isProcessing || mpesaWaiting}>
                                    <FaLock className="me-2" /> Pay Securely & Place Order{grandTotal > 0 ? ` · KSh ${grandTotal.toFixed(2)}` : ''}
                                </button>
                            </div>
                        </div>

                        {/* Right: order summary */}
                        <div className='col-lg-5'>
                            <div className='nk-cart-summary nk-pay-summary'>
                                <h5 className='text-orange fw-bold mb-3'>Order Summary</h5>
                                <div className='nk-cart-summary-row'>
                                    <span>Amount</span>
                                    <span>KSh {cartTotal.toFixed(2)}</span>
                                </div>
                                <div className='nk-cart-summary-row'>
                                    <span>Delivery</span>
                                    <span>{deliveryFee > 0 ? `KSh ${deliveryFee.toFixed(2)}` : 'Free'}</span>
                                </div>
                                {couponDiscount > 0 && (
                                    <div className='nk-cart-summary-row'>
                                        <span>Coupon discount</span>
                                        <span>- KSh {couponDiscount.toFixed(2)}</span>
                                    </div>
                                )}
                                <div className='nk-cart-summary-total nk-cart-summary-row'>
                                    <span>Total</span>
                                    <span>KSh {grandTotal.toFixed(2)}</span>
                                </div>
                                <p className='small mt-3 mb-0' style={{ color: 'rgba(255,248,240,0.65)' }}>
                                    <FaLock className='me-1' /> Payments are processed securely via Safaricom M-PESA Daraja.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </UserDashboardLayout>
    );
}

export default Payment;