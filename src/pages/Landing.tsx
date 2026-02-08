import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Sparkles, Shield, Clock, Users, CheckCircle2, Phone, Mail, MapPin } from 'lucide-react';

<h1 className="text-5xl font-extrabold mb-4 animate-fade">
  Every corner <span className="text-primary">counts</span>
</h1>

<img
  src="https://images.unsplash.com/photo-1581578731548-c64695cc6952"
  className="rounded-xl shadow-lg hover:scale-105 transition"
/>

.animate-fade {
  animation: fadeUp 0.8s ease;
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}

const features = [
  {
    icon: Sparkles,
    title: 'Профессиональная уборка',
    description: 'Наши специалисты используют современное оборудование и экологичные средства',
  },
  {
    icon: Shield,
    title: 'Гарантия качества',
    description: 'Мы гарантируем высокое качество каждой уборки или вернём деньги',
  },
  {
    icon: Clock,
    title: 'Удобное расписание',
    description: 'Выберите удобное время, мы работаем 7 дней в неделю',
  },
  {
    icon: Users,
    title: 'Опытная команда',
    description: 'Все наши сотрудники прошли проверку и обучение',
  },
];

const services = [
  'Генеральная уборка',
  'Поддерживающая уборка',
  'Уборка после ремонта',
  'Мойка окон',
  'Химчистка мебели',
  'Уборка офисов',
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center shadow-glow">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">Qonys</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#services" className="text-muted-foreground hover:text-foreground transition-colors">
              Услуги
            </a>
            <a href="#about" className="text-muted-foreground hover:text-foreground transition-colors">
              О нас
            </a>
            <a href="#contact" className="text-muted-foreground hover:text-foreground transition-colors">
              Контакты
            </a>
          </nav>
          <Link to="/auth">
            <Button className="gradient-hero text-primary-foreground shadow-md hover:shadow-lg transition-all">
              Войти
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute top-20 left-0 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent/20 rounded-full blur-3xl" />
        
        <div className="container mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6 animate-fade-in">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">Клининговые услуги в Талдыкоргане</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold mb-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <span className="text-foreground">Чистота вашего дома — </span>
            <span className="text-gradient">наша забота</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            Профессиональная уборка квартир и домов в Талдыкоргане. 
            Доверьте нам заботу о чистоте — наслаждайтесь результатом!
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <Link to="/auth">
              <Button size="lg" className="gradient-hero text-primary-foreground shadow-lg hover:shadow-xl transition-all w-full sm:w-auto">
                Заказать уборку
              </Button>
            </Link>
            <a href="#services">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Наши услуги
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="about" className="py-20 px-4 gradient-subtle">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Почему выбирают нас</h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Мы делаем уборку простой и приятной для каждого клиента
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div 
                key={feature.title}
                className="bg-card rounded-2xl p-6 shadow-md hover:shadow-lg transition-all animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 px-4">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-4">Наши услуги</h2>
              <p className="text-muted-foreground mb-8">
                Мы предлагаем полный спектр клининговых услуг для вашего дома и офиса
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {services.map((service, index) => (
                  <div 
                    key={service}
                    className="flex items-center gap-3 animate-slide-in"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                    <span>{service}</span>
                  </div>
                ))}
              </div>
              
              <Link to="/auth" className="mt-8 inline-block">
                <Button className="gradient-hero text-primary-foreground">
                  Заказать услугу
                </Button>
              </Link>
            </div>
            
            <div className="relative">
              <div className="aspect-square rounded-3xl gradient-hero p-8 shadow-xl">
                <div className="w-full h-full rounded-2xl bg-card/90 backdrop-blur flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-6xl font-bold text-gradient mb-2">500+</div>
                    <div className="text-muted-foreground">Довольных клиентов</div>
                  </div>
                </div>
              </div>
              <div className="absolute -top-4 -right-4 w-24 h-24 rounded-2xl gradient-hero flex items-center justify-center shadow-lg animate-float">
                <Sparkles className="w-10 h-10 text-primary-foreground" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 px-4 gradient-subtle">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Свяжитесь с нами</h2>
            <p className="text-muted-foreground">
              Мы всегда рады ответить на ваши вопросы
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="bg-card rounded-2xl p-6 text-center shadow-md">
              <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center mx-auto mb-4">
                <Phone className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="font-semibold mb-2">Телефон</h3>
              <p className="text-muted-foreground">+7 (777) 123-45-67</p>
            </div>
            
            <div className="bg-card rounded-2xl p-6 text-center shadow-md">
              <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center mx-auto mb-4">
                <Mail className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="font-semibold mb-2">Email</h3>
              <p className="text-muted-foreground">info@qonys.kz</p>
            </div>
            
            <div className="bg-card rounded-2xl p-6 text-center shadow-md">
              <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="font-semibold mb-2">Адрес</h3>
              <p className="text-muted-foreground">г. Талдыкорган, Казахстан</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-hero flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold">Qonys Cleaning</span>
          </div>
          <p className="text-muted-foreground text-sm">
            © 2024 Qonys Cleaning. Все права защищены.
          </p>
        </div>
      </footer>
    </div>
  );
}
