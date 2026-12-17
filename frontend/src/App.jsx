import { useCallback, useEffect, useMemo, useState } from "react";
import { api, downloadMaterial } from "./api/client.js";
import AdminDashboard from "./components/admin/AdminDashboard.jsx";
import AuthModal from "./components/auth/AuthModal.jsx";
import CartDialog from "./components/cart/CartDialog.jsx";
import ContactSection from "./components/ContactSection.jsx";
import CourseDetails from "./components/courses/CourseDetails.jsx";
import CoursesSection from "./components/courses/CoursesSection.jsx";
import Hero from "./components/home/Hero.jsx";
import WhyLearnStrip from "./components/home/WhyLearnStrip.jsx";
import Footer from "./components/layout/Footer.jsx";
import Navbar from "./components/layout/Navbar.jsx";
import StudyMaterialsSection from "./components/products/StudyMaterialsSection.jsx";

function loadRazorpayScript() {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Could not load secure Razorpay checkout."));
    document.body.append(script);
  });
}

function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const [materials, setMaterials] = useState([]);
  const [isLoadingMaterials, setIsLoadingMaterials] = useState(true);
  const [materialsError, setMaterialsError] = useState("");
  const [reloadMaterials, setReloadMaterials] = useState(0);
  const [user, setUser] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [purchasedMaterialIds, setPurchasedMaterialIds] = useState(new Set());
  const [purchasedCourseIds, setPurchasedCourseIds] = useState(new Set());
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [notice, setNotice] = useState("");
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const isAdminRoute = window.location.pathname === "/admin";
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const closeCourseDetails = useCallback(() => setSelectedCourse(null), []);
  const closeAuth = useCallback(() => {
    setPendingAction(null);
    setIsAuthOpen(false);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoadingMaterials(true);
    setMaterialsError("");
    api.materials(searchTerm, controller.signal)
      .then(({ items }) => setMaterials(items))
      .catch((error) => {
        if (!controller.signal.aborted) setMaterialsError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingMaterials(false);
      });
    return () => controller.abort();
  }, [searchTerm, reloadMaterials]);

  useEffect(() => {
    let active = true;
    api.me()
      .then(({ user: currentUser }) => {
        if (active) setUser(currentUser);
      })
      .catch((error) => {
        if (active && error.status !== 401) setNotice(error.message);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setCart({ items: [], total: 0 });
      setPurchasedMaterialIds(new Set());
      return undefined;
    }

    let active = true;
    Promise.all([api.cart(), api.orders()])
      .then(([nextCart, orderResponse]) => {
        if (!active) return;
        setCart(nextCart);
        const paidItems = orderResponse.items
          .filter((order) => order.status === "paid")
          .flatMap((order) => order.items.map((item) => item.materialId).filter(Boolean));
        setPurchasedMaterialIds(new Set(paidItems.filter((id) => !id.startsWith("course-"))));
        setPurchasedCourseIds(new Set(paidItems.filter((id) => id.startsWith("course-"))));
      })
      .catch((error) => {
        if (active) setNotice(error.message);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const combinedCart = cart;

  const cartCount = useMemo(
    () => combinedCart.items.reduce((count, item) => count + item.quantity, 0),
    [combinedCart.items],
  );

  const addProductToCart = async (product) => {
    try {
      setCart(await api.addCartItem(product.id));
      setNotice(`${product.title} added to your cart.`);
      return true;
    } catch (error) {
      setNotice(error.message);
      return false;
    }
  };

  const addCourseToCart = async (course) => {
    try {
      setCart(await api.addCartItem(course.id));
      setNotice(`${course.title} added to your cart.`);
      return true;
    } catch (error) {
      setNotice(error.message);
      return false;
    }
  };

  const handleAuthSubmit = async ({
    mode,
    name,
    email,
    phoneNumber,
    password,
    rememberMe,
  }) => {
    const result = mode === "login"
      ? await api.login({ email, password, rememberMe })
      : await api.register({ name, email, phoneNumber, password });
    const pending = pendingAction;
    setUser(result.user);
    setPendingAction(null);
    setIsAuthOpen(false);
    setNotice(mode === "login" ? "You are signed in." : "Your account has been created.");
    if (pending?.action === "download") {
      await handleDownload(pending.product);
    } else if (pending?.action === "cart") {
      await addProductToCart(pending.product);
    } else if (pending?.action === "purchase") {
      const added = await addProductToCart(pending.product);
      if (added) setIsCartOpen(true);
    } else if (pending?.action === "course-cart") {
      await addCourseToCart(pending.course);
    } else if (pending?.action === "course-buy") {
      const added = await addCourseToCart(pending.course);
      if (added) setIsCartOpen(true);
    }
  };

  const handleCourseAddToCart = async (course) => {
    if (!user) {
      setPendingAction({ action: "course-cart", course });
      setIsAuthOpen(true);
      setNotice(`Sign in to add ${course.title} to your cart.`);
      return;
    }
    await addCourseToCart(course);
  };

  const handleCourseBuyNow = async (course) => {
    if (!user) {
      setPendingAction({ action: "course-buy", course });
      setIsAuthOpen(true);
      setNotice(`Sign in to enroll in ${course.title}.`);
      return;
    }
    const added = await addCourseToCart(course);
    if (added) setIsCartOpen(true);
  };

  const handleOpenMyLearning = (course) => {
    setSelectedCourse(course);
    setNotice(`Opened ${course.title} in My Learning.`);
  };

  const addToCart = async (product) => {
    if (product.price === 0) {
      if (!product.hasPdf) {
        setNotice("This free PDF is not available until it has been uploaded.");
        return;
      }
      if (!user) {
        setPendingAction({ action: "download", product });
        setIsAuthOpen(true);
        setNotice(`Sign in to download ${product.title}.`);
        return;
      }
      await handleDownload(product);
      return;
    }
    if (!user) {
      setPendingAction({ action: "cart", product });
      setIsAuthOpen(true);
      setNotice(`Sign in to add ${product.title} to your cart.`);
      return;
    }
    await addProductToCart(product);
  };

  const handlePurchaseProduct = async (product) => {
    if (!user) {
      setPendingAction({ action: "purchase", product });
      setIsAuthOpen(true);
      setNotice(`Sign in to purchase ${product.title}.`);
      return;
    }
    const added = await addProductToCart(product);
    if (added) setIsCartOpen(true);
  };

  const openCart = () => {
    if (!user) {
      setIsAuthOpen(true);
      setNotice("Sign in to view your cart.");
      return;
    }
    setIsCartOpen(true);
  };

  const handleLogout = async () => {
    try {
      await api.logout();
      setUser(null);
      setPurchasedCourseIds(new Set());
      setNotice("You are signed out.");
    } catch (error) {
      setNotice(error.message);
    }
  };

  const updateCartQuantity = async (materialId, quantity) => {
    try {
      setCart(await api.updateCartItem(materialId, quantity));
    } catch (error) {
      setNotice(error.message);
    }
  };

  const removeCartItem = async (materialId) => {
    try {
      setCart(await api.removeCartItem(materialId));
    } catch (error) {
      setNotice(error.message);
    }
  };

  const refreshPurchases = async () => {
    const { items } = await api.orders();
    const purchased = items
      .filter((order) => order.status === "paid")
      .flatMap((order) => order.items.map((item) => item.materialId))
      .filter(Boolean);
    setPurchasedMaterialIds(new Set(purchased.filter((id) => !id.startsWith("course-"))));
    setPurchasedCourseIds(new Set(purchased.filter((id) => id.startsWith("course-"))));
  };

  const checkout = async () => {
    setIsCheckingOut(true);
    try {
      await loadRazorpayScript();
      const { order, payment } = await api.createOrder();
      const checkout = new window.Razorpay({
        key: payment.keyId,
        amount: payment.amount,
        currency: payment.currency,
        name: "Gen AI Tech Solutions",
        description: "Courses and digital study materials",
        order_id: payment.orderId,
        prefill: payment.prefill,
        theme: { color: "#D9A21B" },
        handler: async (result) => {
          try {
            await api.verifyOrder(order.id, result);
            setCart(await api.cart());
            await refreshPurchases();
            setIsCartOpen(false);
            setNotice("Payment verified. Your purchased items are now available.");
          } catch (error) {
            setNotice(error.message);
          }
        },
        modal: {
          ondismiss: () => setNotice("Checkout was closed before payment completed."),
        },
      });
      checkout.on("payment.failed", (result) => {
        setNotice(result.error?.description || "Payment did not complete.");
      });
      checkout.open();
    } catch (error) {
      setNotice(error.message);
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleDownload = async (product) => {
    try {
      await downloadMaterial(product.id);
    } catch (error) {
      setNotice(error.message);
    }
  };

  if (isAdminRoute) return <AdminDashboard />;

  return (
    <>
      <Navbar
        cartCount={cartCount}
        onCartClick={openCart}
        onLoginClick={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        onSearchChange={setSearchTerm}
        user={user}
      />
      <main>
        <Hero />
        <CoursesSection
          onAddToCart={handleCourseAddToCart}
          onOpenMyLearning={handleOpenMyLearning}
          onSelectCourse={setSelectedCourse}
          purchasedCourseIds={purchasedCourseIds}
        />
        <StudyMaterialsSection
          error={materialsError}
          isLoading={isLoadingMaterials}
          items={materials}
          onAddToCart={addToCart}
          onDownload={handleDownload}
          onPurchase={handlePurchaseProduct}
          onRetry={() => setReloadMaterials((version) => version + 1)}
          purchasedMaterialIds={purchasedMaterialIds}
          isSignedIn={Boolean(user)}
        />
        <WhyLearnStrip />
        <ContactSection />
      </main>
      <Footer />
      {notice && (
        <div
          className="fixed bottom-5 left-1/2 z-[90] flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-4 rounded-2xl border border-brand-border bg-white px-5 py-3 text-sm font-medium text-brand-text shadow-xl"
          role="status"
        >
          <span>{notice}</span>
          <button
            aria-label="Dismiss message"
            className="rounded-full px-2 py-1 text-lg leading-none text-brand-muted hover:bg-brand-section hover:text-brand-text"
            onClick={() => setNotice("")}
            type="button"
          >
            ×
          </button>
        </div>
      )}
      {isAuthOpen && (
        <AuthModal
          onClose={closeAuth}
          onSubmit={handleAuthSubmit}
        />
      )}
      <CartDialog
        cart={combinedCart}
        isCheckingOut={isCheckingOut}
        isOpen={isCartOpen}
        onCheckout={checkout}
        onClose={closeCart}
        onQuantityChange={updateCartQuantity}
        onRemove={removeCartItem}
      />
      <CourseDetails
        course={selectedCourse}
        inCart={Boolean(
          selectedCourse && courseCart.some((item) => item.id === selectedCourse.id),
        )}
        isPurchased={Boolean(
          selectedCourse && purchasedCourseIds.has(selectedCourse.id),
        )}
        onAddToCart={handleCourseAddToCart}
        onBuyNow={handleCourseBuyNow}
        onClose={closeCourseDetails}
        onOpenMyLearning={handleOpenMyLearning}
      />
    </>
  );
}

export default App;
