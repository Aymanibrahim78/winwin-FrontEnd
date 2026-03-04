import './About.css';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Rocket, Target, ShieldCheck, Crown, 
  Facebook, Instagram, Linkedin, Loader2, Users 
} from 'lucide-react';

const About = () => {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);

  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const res = await axios.get(`${apiUrl}/api/team-members?populate=*`, {
          headers: { Authorization: `Bearer ${apiToken}` }
        });
        
        const formattedTeam = res.data.data.map(item => {
          const attr = item.attributes;
          const imgData = attr.image?.data?.attributes;
          let imageUrl = 'https://via.placeholder.com/300';
          
          if (imgData) {
              const rawUrl = imgData.formats?.medium?.url || imgData.url;
              imageUrl = rawUrl.startsWith('/') ? `${apiUrl}${rawUrl}` : rawUrl;
          }

          return {
            id: item.id,
            name: attr.name,
            roles: attr.roles ? attr.roles.split(',').map(r => r.trim()) : [],
            bio: attr.bio || "Dedicated team member working hard to make our platform the best place for buyers and sellers.", // 🌟 جلب البايو
            image: imageUrl,
            isLeader: attr.isLeader,
            facebook: attr.facebook,
            instagram: attr.instagram,
            linkedin: attr.linkedin
          };
        });

        // الليدر دايماً رقم 1
        formattedTeam.sort((a, b) => (b.isLeader === a.isLeader ? 0 : b.isLeader ? 1 : -1));

        setTeam(formattedTeam);
      } catch (error) {
        console.error("❌ Error fetching team data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTeam();
    window.scrollTo(0, 0);
  }, [apiUrl, apiToken]);

  return (
    <div className="about-wrapper">
      <section className="about-hero">
        <div className="hero-content animate-fade-in-up">
          <div className="badge-glow">About WinWin</div>
          <h1>Redefining the <br/><span className="gradient-text">Marketplace Experience</span></h1>
          <p>
            We are not just a marketplace; we are a community. Built with cutting-edge technology 
            and designed for seamless human connection, our platform empowers everyone to buy, 
            sell, and grow together.
          </p>
        </div>
      </section>

      <section className="about-values">
        <div className="values-grid">
          <div className="value-card">
            <Rocket size={40} className="value-icon" />
            <h3>Innovation</h3>
            <p>Pushing boundaries to bring you the fastest and smartest trading experience.</p>
          </div>
          <div className="value-card">
            <Target size={40} className="value-icon" />
            <h3>Mission</h3>
            <p>To connect millions of buyers and sellers in a safe, dynamic ecosystem.</p>
          </div>
          <div className="value-card">
            <ShieldCheck size={40} className="value-icon" />
            <h3>Trust</h3>
            <p>Your security is our priority. Verified users and protected transactions.</p>
          </div>
        </div>
      </section>

      <section className="about-team-section">
        <div className="team-header text-center">
          <h2>Meet The <span className="highlight">Minds</span> Behind The Magic</h2>
          <p>The dedicated team turning lines of code into an extraordinary experience.</p>
        </div>

        {loading ? (
          <div className="loader-container"><Loader2 className="animate-spin" size={60} color="#26bad4"/></div>
        ) : team.length === 0 ? (
          <div className="no-team-data">
            <Users size={50} color="#cbd5e1" />
            <p>Team data is currently being updated in the backend.</p>
          </div>
        ) : (
          <div className="team-grid">
            {team.map(member => (
              <div key={member.id} className={`team-card ${member.isLeader ? 'leader-card' : 'regular-card'}`}>
                
                {member.isLeader && (
                  <div className="leader-badge">
                    <Crown size={20} fill="#eab308" color="#eab308" />
                    <span>Founder & Leader</span>
                  </div>
                )}

                <div className="member-image-wrapper">
                  <img src={member.image} alt={member.name} className="member-image" />
                </div>
                
                <div className="member-info">
                  <h3 className="member-name">{member.name}</h3>
                  
                  {/* 🌟 المهام (Roles) 🌟 */}
                  <div className="member-roles">
                    {member.roles.map((role, index) => (
                      <span key={index} className="role-chip">{role}</span>
                    ))}
                  </div>

                  {/* 🌟 البايو (النبذة) 🌟 */}
                  <p className="member-bio">{member.bio}</p>

                  <div className="member-socials">
                    {member.facebook && (
                      <a href={member.facebook} target="_blank" rel="noreferrer" className="social-icon"><Facebook size={20}/></a>
                    )}
                    {member.instagram && (
                      <a href={member.instagram} target="_blank" rel="noreferrer" className="social-icon"><Instagram size={20}/></a>
                    )}
                    {member.linkedin && (
                      <a href={member.linkedin} target="_blank" rel="noreferrer" className="social-icon"><Linkedin size={20}/></a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default About;